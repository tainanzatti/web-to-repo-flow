import { createFileRoute } from '@tanstack/react-router'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { GatewayError, streamResponse } from '@lovable.dev/ai-gateway'
import { z } from 'zod'
import type { Database, Json } from '@/integrations/supabase/types'
import type { ChatUIMessage } from '@/lib/chat'

const bodySchema = z.object({
  threadId: z.string().uuid(),
  message: z.string().trim().min(1).max(12000),
})

function supabaseFetch(key: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined)
    if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value))
    if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization')
    headers.set('apikey', key)
    return fetch(input, { ...init, headers })
  }
}

function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status })
}

async function saveMessage(
  supabase: SupabaseClient<Database>,
  threadId: string,
  userId: string,
  role: 'user' | 'assistant',
  text: string,
): Promise<ChatUIMessage> {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ thread_id: threadId, user_id: userId, role, parts: [{ type: 'text', text }] as NonNullable<Json> })
    .select('id, role, parts, created_at')
    .single()
  if (error) throw error
  return {
    id: data.id,
    role: data.role === 'user' ? 'user' : 'assistant',
    parts: [{ type: 'text', text }],
    createdAt: data.created_at,
  }
}

export const Route = createFileRoute('/api/chat')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authorization = request.headers.get('authorization')
        if (!authorization?.startsWith('Bearer ')) return jsonError('Entre na sua conta para continuar.', 401)
        const token = authorization.slice(7)
        const url = process.env['SUPABASE_URL'] ?? process.env['VITE_SUPABASE_URL']
        const key = process.env['SUPABASE_PUBLISHABLE_KEY'] ?? process.env['VITE_SUPABASE_PUBLISHABLE_KEY']
        if (!url || !key) return jsonError('Serviço temporariamente indisponível.', 503)

        const supabase = createClient<Database>(url, key, {
          global: { fetch: supabaseFetch(key), headers: { Authorization: `Bearer ${token}` } },
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
        })
        const { data: claims, error: authError } = await supabase.auth.getClaims(token)
        const userId = claims?.claims?.sub
        if (authError || !userId) return jsonError('Sua sessão expirou. Entre novamente.', 401)

        let input: z.infer<typeof bodySchema>
        try {
          input = bodySchema.parse(await request.json())
        } catch {
          return jsonError('Escreva uma dúvida válida antes de enviar.')
        }

        const { data: thread, error: threadError } = await supabase
          .from('chat_threads')
          .select('id, title')
          .eq('id', input.threadId)
          .eq('user_id', userId)
          .maybeSingle()
        if (threadError || !thread) return jsonError('Conversa não encontrada.', 404)

        try {
          await saveMessage(supabase, input.threadId, userId, 'user', input.message)
        } catch (error) {
          console.error('Erro ao salvar mensagem do usuário:', error)
          return jsonError('Não foi possível salvar sua mensagem. Tente novamente.', 500)
        }

        const { data: history, error: historyError } = await supabase
          .from('chat_messages')
          .select('role, parts, created_at')
          .eq('thread_id', input.threadId)
          .eq('user_id', userId)
          .order('created_at', { ascending: true })
          .limit(100)
        if (historyError) return jsonError('Não foi possível carregar o histórico.', 500)

        if (thread.title === 'Nova conversa') {
          const title = input.message.replace(/\s+/g, ' ').slice(0, 72)
          const { error } = await supabase.from('chat_threads').update({ title, updated_at: new Date().toISOString() }).eq('id', input.threadId)
          if (error) console.error('Erro ao nomear conversa:', error)
        } else {
          const { error } = await supabase.from('chat_threads').update({ updated_at: new Date().toISOString() }).eq('id', input.threadId)
          if (error) console.error('Erro ao atualizar conversa:', error)
        }

        const modelInput = (history ?? []).map((message) => ({
          role: message.role === 'user' ? 'user' as const : 'assistant' as const,
          content: Array.isArray(message.parts)
            ? message.parts.map((part) => typeof part === 'object' && part && 'text' in part && typeof part.text === 'string' ? part.text : '').join('')
            : '',
        })).filter((message) => message.content.trim())

        const encoder = new TextEncoder()
        let answer = ''
        let saved = false
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            const send = (event: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`))
            const persistPartial = async () => {
              if (!answer.trim() || saved) return
              const message = await saveMessage(supabase, input.threadId, userId, 'assistant', answer)
              saved = true
              send({ type: 'app.assistant.saved', message })
            }

            void (async () => {
              try {
                const events = await streamResponse({
                  model: 'openai/gpt-6.1-sol',
                  instructions: `Você é o Instrutor PMSC, professor particular de um candidato ao concurso de Soldado da Polícia Militar de Santa Catarina, banca Instituto AOCP. Responda em português brasileiro, de forma clara, precisa e útil para prova. O conteúdo é o Edital 002/CCP/2026 retificado em 03/12/2026: Língua Portuguesa, Informática, Direito Constitucional, Penal Comum, Processual Penal Comum, Penal Militar, Legislação Especial, Trânsito, Legislação Institucional e Ordem Pública para redação. Explique o porquê, aponte pegadinhas AOCP e cite fundamento legal ou jurisprudencial somente quando tiver segurança. Nunca invente artigos, súmulas, julgados ou alterações recentes. Se a dúvida depender de atualização que você não consegue confirmar, diga isso expressamente e indique a fonte oficial (Planalto, ALESC, STF, STJ ou PMSC). Não apresente uma resposta insegura como certeza. Use markdown com parágrafos curtos e listas quando ajudarem.`,
                  input: modelInput,
                }, { signal: request.signal })
                for await (const event of events) {
                  if (event.type === 'response.output_text.delta') answer += event.delta
                  send(event)
                }
                if (!answer.trim()) throw new Error('A IA retornou uma resposta vazia.')
                await persistPartial()
                send({ type: 'app.done' })
              } catch (error) {
                if (error instanceof GatewayError) {
                  console.error('Falha no Instrutor PMSC:', error.code, error.httpStatus, error.ids)
                } else {
                  console.error('Falha no Instrutor PMSC:', error)
                }
                try { await persistPartial() } catch (saveError) { console.error('Erro ao salvar resposta parcial:', saveError) }
                if (!request.signal.aborted) {
                  send({ type: 'app.error', error: saved ? 'A resposta foi interrompida, mas o trecho gerado ficou salvo.' : 'Não consegui concluir a resposta. Sua dúvida está salva; tente novamente.' })
                }
                send({ type: 'app.done' })
              } finally {
                controller.close()
              }
            })()
          },
        })

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            'X-Accel-Buffering': 'no',
          },
        })
      },
    },
  },
})

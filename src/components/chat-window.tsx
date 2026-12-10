import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { ChatStatus } from 'ai'
import { BookOpenCheck } from 'lucide-react'
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation'
import { Message, MessageContent, MessageResponse } from '@/components/ai-elements/message'
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@/components/ai-elements/prompt-input'
import { Shimmer } from '@/components/ai-elements/shimmer'
import { supabase } from '@/integrations/supabase/client'
import { messageText, type ChatUIMessage } from '@/lib/chat'
import instrutorPmsc from '@/assets/instrutor-pmsc.png'

const suggestions = [
  'Explique prisão em flagrante com uma pegadinha da AOCP.',
  'Quais são os pontos mais importantes do Art. 5º da Constituição?',
  'Monte uma revisão rápida de crase com exemplos.',
]

export function ChatWindow({ threadId, initialMessages }: { threadId: string; initialMessages: ChatUIMessage[] }) {
  const queryClient = useQueryClient()
  const [messages, setMessages] = useState<ChatUIMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [status, setStatus] = useState<ChatStatus>('ready')
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const generating = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    textareaRef.current?.focus()
  }, [threadId])

  useEffect(() => () => abortRef.current?.abort(), [])

  const focusInput = () => window.setTimeout(() => textareaRef.current?.focus(), 0)

  const updateAssistant = (id: string, text: string) => {
    setMessages((current) => {
      const exists = current.some((message) => message.id === id)
      if (!exists) return [...current, { id, role: 'assistant', parts: [{ type: 'text', text }] }]
      return current.map((message) => message.id === id ? { ...message, parts: [{ type: 'text', text }] } : message)
    })
  }

  const sendMessage = async (raw: string) => {
    const text = raw.trim()
    if (!text || generating) return
    setInput('')
    setError(null)
    setStatus('submitted')
    focusInput()
    const optimistic: ChatUIMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      parts: [{ type: 'text', text }],
    }
    setMessages((current) => [...current, optimistic])
    const assistantId = crypto.randomUUID()
    let partial = ''
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const { data: sessionData } = await supabase.auth.getSession()
      const token = sessionData.session?.access_token
      if (!token) throw new Error('Sua sessão expirou. Entre novamente.')
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, message: text }),
        signal: controller.signal,
      })
      if (!response.ok) {
        const body = await response.json().catch(() => ({ error: 'Não foi possível enviar sua dúvida.' })) as { error?: string }
        throw new Error(body.error ?? 'Não foi possível enviar sua dúvida.')
      }
      if (!response.body) throw new Error('A resposta não pôde ser carregada.')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      const processEvent = (event: { type?: string; delta?: string; error?: string; message?: ChatUIMessage }) => {
        if (event.type === 'response.output_text.delta' && typeof event.delta === 'string') {
          partial += event.delta
          updateAssistant(assistantId, partial)
          setStatus('streaming')
        } else if (event.type === 'app.assistant.saved' && event.message) {
          const savedMessage = event.message
          setMessages((current) => {
            const exists = current.some((message) => message.id === assistantId)
            if (exists) return current.map((message) => message.id === assistantId ? savedMessage : message)
            return current.some((message) => message.id === savedMessage.id) ? current : [...current, savedMessage]
          })
        } else if (event.type === 'app.error') {
          setError(event.error ?? 'A resposta foi interrompida.')
          setStatus('error')
        }
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const frames = buffer.split('\n\n')
        buffer = frames.pop() ?? ''
        for (const frame of frames) {
          const line = frame.split('\n').find((item) => item.startsWith('data: '))
          if (line) processEvent(JSON.parse(line.slice(6)))
        }
      }
      if (buffer.trim().startsWith('data: ')) processEvent(JSON.parse(buffer.trim().slice(6)))
      setStatus((current) => current === 'error' ? 'error' : 'ready')
      await queryClient.invalidateQueries({ queryKey: ['chat-threads'] })
      await queryClient.invalidateQueries({ queryKey: ['chat-thread', threadId] })
    } catch (cause) {
      if (controller.signal.aborted) {
        setStatus('ready')
      } else {
        setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a resposta.')
        setStatus('error')
      }
    } finally {
      abortRef.current = null
      focusInput()
    }
  }

  const stop = () => {
    abortRef.current?.abort()
    setStatus('ready')
    focusInput()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="mx-auto w-full max-w-3xl px-4 py-6">
          {messages.length === 0 ? (
            <ConversationEmptyState
              icon={<img src={instrutorPmsc} alt="Instrutor PMSC" className="h-20 w-20 rounded-2xl border border-primary/30 object-cover" />}
              title="Como posso ajudar na sua preparação?"
              description="Pergunte sobre um assunto, uma alternativa ou a melhor forma de revisar."
            >
              <div className="mt-5 grid w-full max-w-xl gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => { setInput(suggestion); focusInput() }}
                    className="rounded-xl border border-border-soft bg-card px-4 py-3 text-left text-xs leading-relaxed text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </ConversationEmptyState>
          ) : (
            messages.map((message) => (
              <Message key={message.id} from={message.role}>
                <MessageContent className="group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                  {message.role === 'assistant' ? (
                    <MessageResponse isAnimating={generating && message.id === messages.at(-1)?.id}>
                      {messageText(message)}
                    </MessageResponse>
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{messageText(message)}</p>
                  )}
                </MessageContent>
              </Message>
            ))
          )}
          {status === 'submitted' && (
            <Message from="assistant">
              <MessageContent>
                <Shimmer>Consultando o conteúdo da PMSC…</Shimmer>
              </MessageContent>
            </Message>
          )}
          {error && (
            <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive">
              {error}
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="border-t border-border-soft bg-background p-3 sm:p-4">
        <div className="mx-auto max-w-3xl">
          <PromptInput onSubmit={(message, event) => { event.preventDefault(); void sendMessage(message.text) }}>
            <PromptInputTextarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Digite sua dúvida sobre a PMSC…"
              aria-label="Sua dúvida"
              disabled={generating}
              rows={2}
            />
            <PromptInputFooter className="justify-end">
              <PromptInputSubmit
                status={status}
                onStop={stop}
                disabled={!generating && !input.trim()}
                aria-label={generating ? 'Parar resposta' : 'Enviar dúvida'}
              />
            </PromptInputFooter>
          </PromptInput>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[10px] leading-relaxed text-faint">
            <BookOpenCheck size={11} /> Confira referências críticas nas fontes oficiais. A IA pode cometer erros.
          </p>
        </div>
      </div>
    </div>
  )
}

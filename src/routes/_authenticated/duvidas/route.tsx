import { createFileRoute, Link, Outlet, useNavigate } from '@tanstack/react-router'
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { ArrowLeft, Loader2, MessageSquareText, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { chatThreadsQueryOptions, createChatThread, deleteChatThread } from '@/lib/chat.functions'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_authenticated/duvidas')({
  loader: ({ context }) => context.queryClient.ensureQueryData(chatThreadsQueryOptions),
  component: DuvidasLayout,
})

function DuvidasLayout() {
  const { data: threads } = useSuspenseQuery(chatThreadsQueryOptions)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const novaConversa = async () => {
    if (creating) return
    setCreating(true)
    setError(null)
    try {
      const thread = await createChatThread({ data: {} })
      await queryClient.invalidateQueries({ queryKey: ['chat-threads'] })
      await navigate({ to: '/duvidas/$threadId', params: { threadId: thread.id } })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível criar a conversa.')
    } finally {
      setCreating(false)
    }
  }

  const excluir = async (threadId: string) => {
    if (!window.confirm('Excluir esta conversa e todas as mensagens?')) return
    try {
      await deleteChatThread({ data: { threadId } })
      await queryClient.invalidateQueries({ queryKey: ['chat-threads'] })
      await navigate({ to: '/duvidas' })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível excluir.')
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center gap-3 border-b border-border-soft px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 rounded-lg border border-border-soft px-3 py-2 text-xs text-muted-foreground transition hover:text-foreground">
          <ArrowLeft size={14} /> Painel
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-lg font-bold">Instrutor PMSC</h1>
          <p className="text-[11px] text-muted-foreground">Dúvidas sobre o edital, questões e revisão para a prova</p>
        </div>
        <button onClick={novaConversa} disabled={creating} className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-50">
          {creating ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Nova conversa
        </button>
      </header>

      <div className="grid min-h-0 flex-1 md:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="max-h-64 overflow-y-auto border-b border-border-soft bg-sidebar p-3 md:max-h-none md:border-b-0 md:border-r">
          <div className="mb-2 flex items-center gap-2 px-2 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
            <MessageSquareText size={13} /> Suas conversas
          </div>
          {error && <p className="mb-2 rounded-lg border border-destructive/40 p-2 text-xs text-destructive">{error}</p>}
          {threads.length === 0 ? (
            <p className="px-2 py-4 text-xs leading-relaxed text-faint">Crie uma conversa para cada matéria, simulado ou assunto.</p>
          ) : (
            <div className="space-y-1">
              {threads.map((thread) => (
                <div key={thread.id} className="group flex items-center gap-1 rounded-lg hover:bg-card-raised">
                  <Link
                    to="/duvidas/$threadId"
                    params={{ threadId: thread.id }}
                    activeProps={{ className: 'bg-sidebar-active text-foreground' }}
                    className="min-w-0 flex-1 truncate rounded-lg px-3 py-2.5 text-xs text-muted-foreground transition hover:text-foreground"
                  >
                    {thread.title}
                  </Link>
                  <button onClick={() => excluir(thread.id)} aria-label={`Excluir ${thread.title}`} className="mr-1 rounded p-1.5 text-faint opacity-60 transition hover:text-destructive group-hover:opacity-100">
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>
        <main className={cn('min-w-0', 'flex min-h-[65vh] flex-col md:min-h-0')}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

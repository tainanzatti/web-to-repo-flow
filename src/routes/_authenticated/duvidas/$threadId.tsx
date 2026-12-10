import { createFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { chatThreadQueryOptions } from '@/lib/chat.functions'
import { ChatWindow } from '@/components/chat-window'

export const Route = createFileRoute('/_authenticated/duvidas/$threadId')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(chatThreadQueryOptions(params.threadId)),
  head: () => ({
    meta: [
      { title: 'Conversa de estudos — Instrutor PMSC' },
      { name: 'description', content: 'Conversa salva com o Instrutor PMSC sobre o edital e a preparação para a prova.' },
      { property: 'og:title', content: 'Conversa de estudos — Instrutor PMSC' },
      { property: 'og:description', content: 'Revise uma dúvida e continue sua conversa com o Instrutor PMSC.' },
      { property: 'og:type', content: 'article' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: ChatThreadPage,
})

function ChatThreadPage() {
  const { threadId } = Route.useParams()
  const { data } = useSuspenseQuery(chatThreadQueryOptions(threadId))
  return <ChatWindow key={threadId} threadId={threadId} initialMessages={data.messages} />
}

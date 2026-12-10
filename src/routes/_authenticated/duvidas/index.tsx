import { createFileRoute } from '@tanstack/react-router'
import { BookOpenCheck, Scale, Siren } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/duvidas/')({
  head: () => ({
    meta: [
      { title: 'Dúvidas com IA — Instrutor PMSC' },
      { name: 'description', content: 'Conversas de dúvidas com IA sobre o edital PMSC 2026, com histórico salvo na conta.' },
      { property: 'og:title', content: 'Dúvidas com IA — Instrutor PMSC' },
      { property: 'og:description', content: 'Tire dúvidas sobre matérias, questões e revisão para o concurso PMSC.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: DuvidasIndex,
})

function DuvidasIndex() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="max-w-lg text-center">
        <div className="mx-auto flex w-fit items-center gap-2 rounded-2xl border border-primary/30 bg-card p-4 text-primary">
          <Siren size={25} />
          <Scale size={25} />
          <BookOpenCheck size={25} />
        </div>
        <h2 className="mt-5 font-display text-xl font-bold">Uma conversa para cada dúvida</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Separe por matéria, simulado ou assunto. Tudo fica salvo na sua conta para continuar em qualquer aparelho.
        </p>
        <p className="mt-4 text-xs text-faint">Aperte “Nova conversa” para começar.</p>
      </div>
    </div>
  )
}

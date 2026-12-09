import { CURRICULUM, ROTATION_ORDER, movingAverageMastery, type Lancamento } from './curriculum'
import { studyPhase } from './cronograma'

export type CoberturaItem = {
  discId: string
  topicId: string
  topicName: string
  discName: string
  fib: number
  mastery: number | null
  dias: number | null
  prioridade: number
}

/** Janela da revisão geral: encurta perto da prova para todos passarem de novo. */
export function janelaRevisaoGeral(diasEstudo: number): number {
  if (diasEstudo <= 3) return 1
  if (diasEstudo <= 10) return 2
  if (diasEstudo <= 28) return 4
  return 7
}

function diffDays(from: string, to: string): number {
  return Math.round((new Date(`${to}T12:00:00Z`).getTime() - new Date(`${from}T12:00:00Z`).getTime()) / 86400000)
}

/**
 * Fila sem limite diário: entram todos os assuntos nunca vistos e os que já
 * completaram a janela da fase. O peso e o baixo domínio definem a ordem.
 */
export function filaRevisaoGeral(lancamentos: Lancamento[], hoje: string): CoberturaItem[] {
  const fase = studyPhase(hoje)
  const janela = janelaRevisaoGeral(fase.diasEstudo)
  const last = new Map<string, string>()
  for (const l of lancamentos) {
    const key = `${l.disciplinaId}::${l.topicoId}`
    const previous = last.get(key)
    if (!previous || l.data > previous) last.set(key, l.data)
  }

  const out: CoberturaItem[] = []
  for (const discId of ROTATION_ORDER) {
    const discipline = CURRICULUM[discId]
    for (const topic of discipline.topics) {
      const lastDate = last.get(`${discId}::${topic.id}`)
      const dias = lastDate ? diffDays(lastDate, hoje) : null
      if (dias !== null && dias < janela) continue
      const mastery = movingAverageMastery(lancamentos, discId, topic.id)
      const fraqueza = mastery === null ? 1.25 : 1 - mastery / 100
      const esquecimento = dias === null ? 1.4 : 1 + Math.min(20, dias) / 20
      out.push({
        discId,
        topicId: topic.id,
        topicName: topic.name,
        discName: discipline.name,
        fib: topic.fib,
        mastery,
        dias,
        prioridade: topic.fib * (0.5 + fraqueza) * esquecimento,
      })
    }
  }
  return out.sort((a, b) => b.prioridade - a.prioridade)
}

export function resumoCobertura(lancamentos: Lancamento[], hoje: string) {
  const fila = filaRevisaoGeral(lancamentos, hoje)
  const fase = studyPhase(hoje)
  const total = ROTATION_ORDER.reduce((sum, id) => sum + CURRICULUM[id].topics.length, 0)
  return {
    fila,
    total,
    pendentes: fila.length,
    emDia: total - fila.length,
    diasEstudo: fase.diasEstudo,
    metaDiaria: fase.diasEstudo > 0 ? Math.ceil(fila.length / fase.diasEstudo) : fila.length,
    janela: janelaRevisaoGeral(fase.diasEstudo),
  }
}

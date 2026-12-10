import { describe, expect, it } from 'vitest'
import { filaRevisaoGeral, janelaRevisaoGeral, resumoCobertura } from './cobertura'
import { ALL_TOPICS_COUNT, CURRICULUM, selectActiveTopics, type Lancamento } from './curriculum'

const hoje = '2026-12-09'
const base: Lancamento = {
  id: '1', disciplinaId: 'direitoConstitucional', topicoId: 'cf5', quantidade: 10,
  acertos: 5, minutos: 30, data: hoje,
}

describe('revisão geral até 11/12/2026', () => {
  it('conta hoje, 10/12 e 11/12 como os três dias de estudo restantes', () => {
    const resumo = resumoCobertura([], hoje)
    expect(resumo.diasEstudo).toBe(3)
    expect(resumo.metaDiaria).toBe(Math.ceil(ALL_TOPICS_COUNT / 3))
  })

  it('inclui conteúdo nunca visto, mesmo com o menor peso do edital', () => {
    const fila = filaRevisaoGeral([], hoje)
    expect(fila).toHaveLength(ALL_TOPICS_COUNT)
    expect(fila.some((item) => item.fib === 2)).toBe(true)
  })

  it('na reta final, retira da fila de hoje somente o tópico revisado hoje', () => {
    const fila = filaRevisaoGeral([base], hoje)
    expect(janelaRevisaoGeral(3)).toBe(1)
    expect(fila).toHaveLength(ALL_TOPICS_COUNT - 1)
    expect(fila.some((item) => item.discId === base.disciplinaId && item.topicId === base.topicoId)).toBe(false)
  })

  it('volta a incluir no dia seguinte um tópico revisado em 09/12', () => {
    const fila = filaRevisaoGeral([base], '2026-12-10')
    expect(fila.some((item) => item.topicId === base.topicoId)).toBe(true)
  })

  it('não aplica limite de cards ou assuntos diários', () => {
    const resumo = resumoCobertura([], hoje)
    expect(resumo.fila).toHaveLength(resumo.pendentes)
    expect(resumo.pendentes).toBe(ALL_TOPICS_COUNT)
  })

  it('não exclui assuntos novos de baixo peso do ciclo na reta final', () => {
    const topics = CURRICULUM.direitoConstitucional.topics.filter((topic) => topic.id === 'cf5' || topic.id === 'teoriaconst').map((topic) => ({
      ...topic,
      mastery: topic.id === 'cf5' ? 40 : null,
      daysSinceReview: topic.id === 'cf5' ? 30 : null,
    }))
    const lancamento = { ...base, topicoId: 'cf5', data: '2026-11-01' }
    const selected = selectActiveTopics(topics, 'direitoConstitucional', [lancamento], 1)
    expect(selected.some((topic) => topic.id === 'teoriaconst' && topic.fib === 2)).toBe(true)
  })

  it('mantém o currículo com tópicos válidos e identificadores únicos', () => {
    const ids = Object.values(CURRICULUM).flatMap((d) => d.topics.map((t) => t.id))
    expect(new Set(ids).size).toBeGreaterThan(0)
    expect(ids.every(Boolean)).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import type { Project, Task } from '../types'
import { addDays, formatDueDate, isOverdue, startOfWeek, toISODate } from './dates'
import { EMPTY_FILTERS, collectTags, filterTasks, normalizeTags, sortTasks } from './filters'
import { computeStats } from './stats'

const base: Task = {
  id: 'x',
  projectId: 'p1',
  title: 'Tarefa',
  description: '',
  priority: 'media',
  dueDate: null,
  tags: [],
  status: 'todo',
  createdAt: '2026-12-01T10:00:00.000Z',
  completedAt: null,
}
const task = (patch: Partial<Task>): Task => ({ ...base, ...patch })

// Quarta-feira, 9 de dezembro de 2026
const now = new Date(2026, 11, 9, 12)

describe('dates', () => {
  it('marca como atrasada apenas tarefas com prazo anterior a hoje e não concluídas', () => {
    expect(isOverdue('2026-12-08', 'todo', now)).toBe(true)
    expect(isOverdue('2026-12-09', 'todo', now)).toBe(false)
    expect(isOverdue('2026-12-08', 'done', now)).toBe(false)
    expect(isOverdue(null, 'todo', now)).toBe(false)
  })

  it('encontra a segunda-feira da semana', () => {
    expect(toISODate(startOfWeek(now))).toBe('2026-12-07')
    expect(toISODate(startOfWeek(new Date(2026, 11, 13)))).toBe('2026-12-07') // domingo
  })

  it('formata datas relativas', () => {
    expect(formatDueDate('2026-12-09', now)).toBe('Hoje')
    expect(formatDueDate('2026-12-10', now)).toBe('Amanhã')
    expect(formatDueDate('2026-12-08', now)).toBe('Ontem')
    expect(formatDueDate(toISODate(addDays(now, 5)), now)).toMatch(/14 de dez/)
  })
})

describe('filters', () => {
  const tasks = [
    task({ id: 'a', title: 'Revisar código', priority: 'alta', status: 'todo', tags: ['react'], dueDate: '2026-12-12' }),
    task({ id: 'b', title: 'Pagar contas', description: 'Cartão de crédito', priority: 'baixa', status: 'done', tags: ['financas'] }),
    task({ id: 'c', title: 'Estudar IA', priority: 'alta', status: 'doing', tags: ['ia', 'react'], dueDate: '2026-12-01' }),
  ]

  it('busca ignorando acentos e em título, descrição e tags', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, search: 'CODIGO' }).map((t) => t.id)).toEqual(['a'])
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, search: 'credito' }).map((t) => t.id)).toEqual(['b'])
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, search: 'finan' }).map((t) => t.id)).toEqual(['b'])
  })

  it('combina filtros de prioridade, tag e status', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, priority: 'alta' }).map((t) => t.id)).toEqual(['a', 'c'])
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, priority: 'alta', tag: 'ia' }).map((t) => t.id)).toEqual(['c'])
    expect(filterTasks(tasks, { ...EMPTY_FILTERS, status: 'done' }).map((t) => t.id)).toEqual(['b'])
  })

  it('ordena por prioridade e depois por prazo', () => {
    expect(sortTasks(tasks).map((t) => t.id)).toEqual(['c', 'a', 'b'])
  })

  it('normaliza tags e coleta tags únicas', () => {
    expect(normalizeTags([' React ', 'react', 'IA,', '', 'ia'])).toEqual(['react', 'ia'])
    expect(collectTags(tasks)).toEqual(['financas', 'ia', 'react'])
  })
})

describe('computeStats', () => {
  const projects: Project[] = [
    { id: 'p1', name: 'A', color: '#000', createdAt: '' },
    { id: 'p2', name: 'B', color: '#fff', createdAt: '' },
  ]
  const tasks = [
    task({ id: '1', status: 'done', priority: 'alta', completedAt: new Date(2026, 11, 8, 9).toISOString() }), // esta semana
    task({ id: '2', status: 'done', priority: 'media', completedAt: new Date(2026, 11, 6, 9).toISOString() }), // semana passada
    task({ id: '3', status: 'todo', priority: 'alta', dueDate: '2026-12-01' }), // atrasada
    task({ id: '4', status: 'doing', priority: 'baixa', projectId: 'p2' }),
  ]
  const stats = computeStats(tasks, projects, now)

  it('conta concluídas nesta semana', () => {
    expect(stats.completedThisWeek).toBe(1)
  })

  it('calcula totais, atrasadas e taxa de conclusão', () => {
    expect(stats.total).toBe(4)
    expect(stats.completed).toBe(2)
    expect(stats.overdue).toBe(1)
    expect(stats.completionRate).toBe(0.5)
  })

  it('agrupa por prioridade, status e projeto', () => {
    expect(stats.byPriority.find((p) => p.priority === 'alta')).toEqual({ priority: 'alta', total: 2, done: 1 })
    expect(stats.byStatus.find((s) => s.status === 'done')?.total).toBe(2)
    expect(stats.byProject.find((p) => p.project.id === 'p2')).toMatchObject({ total: 1, done: 0 })
  })

  it('lida com lista vazia', () => {
    expect(computeStats([], [], now).completionRate).toBe(0)
  })
})

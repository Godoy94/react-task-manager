import type { Filters, Task } from '../types'
import { PRIORITY_RANK } from './constants'

export const EMPTY_FILTERS: Filters = { search: '', priority: '', tag: '', status: '' }

export const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export function matchesFilters(task: Task, filters: Filters): boolean {
  if (filters.priority && task.priority !== filters.priority) return false
  if (filters.tag && !task.tags.includes(filters.tag)) return false
  if (filters.status && task.status !== filters.status) return false
  const term = normalize(filters.search.trim())
  if (term) {
    const haystack = normalize([task.title, task.description, ...task.tags].join(' '))
    if (!haystack.includes(term)) return false
  }
  return true
}

export const filterTasks = (tasks: Task[], filters: Filters) => tasks.filter((t) => matchesFilters(t, filters))

export const hasActiveFilters = (filters: Filters) =>
  Boolean(filters.search.trim() || filters.priority || filters.tag || filters.status)

/** Ordena por prioridade (alta primeiro) e depois pelo prazo (sem prazo por último). */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    if (byPriority !== 0) return byPriority
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate)
    if (a.dueDate) return -1
    if (b.dueDate) return 1
    return a.createdAt.localeCompare(b.createdAt)
  })
}

export const collectTags = (tasks: Task[]) => [...new Set(tasks.flatMap((t) => t.tags))].sort((a, b) => a.localeCompare(b, 'pt-BR'))

export const normalizeTags = (tags: string[]) =>
  [...new Set(tags.map((t) => t.trim().replace(/,+$/, '').trim().toLowerCase()).filter(Boolean))]

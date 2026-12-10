import type { Priority, Project, Status, Task } from '../types'
import { PRIORITIES, STATUSES } from './constants'
import { addDays, isOverdue, startOfWeek } from './dates'

export interface Stats {
  total: number
  completed: number
  completedThisWeek: number
  overdue: number
  completionRate: number
  byPriority: { priority: Priority; total: number; done: number }[]
  byStatus: { status: Status; total: number }[]
  byProject: { project: Project; total: number; done: number }[]
}

export function computeStats(tasks: Task[], projects: Project[], now = new Date()): Stats {
  const weekStart = startOfWeek(now).getTime()
  const weekEnd = addDays(new Date(weekStart), 7).getTime()
  const completed = tasks.filter((t) => t.status === 'done')
  const completedThisWeek = completed.filter((t) => {
    if (!t.completedAt) return false
    const time = new Date(t.completedAt).getTime()
    return time >= weekStart && time < weekEnd
  }).length

  return {
    total: tasks.length,
    completed: completed.length,
    completedThisWeek,
    overdue: tasks.filter((t) => isOverdue(t.dueDate, t.status, now)).length,
    completionRate: tasks.length ? completed.length / tasks.length : 0,
    byPriority: PRIORITIES.map((priority) => ({
      priority,
      total: tasks.filter((t) => t.priority === priority).length,
      done: tasks.filter((t) => t.priority === priority && t.status === 'done').length,
    })),
    byStatus: STATUSES.map((status) => ({ status, total: tasks.filter((t) => t.status === status).length })),
    byProject: projects.map((project) => {
      const own = tasks.filter((t) => t.projectId === project.id)
      return { project, total: own.length, done: own.filter((t) => t.status === 'done').length }
    }),
  }
}

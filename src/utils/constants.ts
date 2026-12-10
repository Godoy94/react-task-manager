import type { Priority, Status } from '../types'

export const STATUSES: Status[] = ['todo', 'doing', 'done']
export const PRIORITIES: Priority[] = ['alta', 'media', 'baixa']

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'A fazer',
  doing: 'Em andamento',
  done: 'Concluída',
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
}

export const PRIORITY_RANK: Record<Priority, number> = { alta: 0, media: 1, baixa: 2 }

export const PROJECT_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#ef4444', '#8b5cf6']

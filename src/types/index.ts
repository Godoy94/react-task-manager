export type Priority = 'baixa' | 'media' | 'alta'
export type Status = 'todo' | 'doing' | 'done'
export type ViewMode = 'list' | 'kanban' | 'stats'
export type Theme = 'light' | 'dark' | 'system'

export interface Project {
  id: string
  name: string
  color: string
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  priority: Priority
  dueDate: string | null // yyyy-mm-dd
  tags: string[]
  status: Status
  createdAt: string
  completedAt: string | null
}

export interface Filters {
  search: string
  priority: Priority | ''
  tag: string
  status: Status | ''
}

export interface TaskInput {
  projectId: string
  title: string
  description: string
  priority: Priority
  dueDate: string | null
  tags: string[]
  status: Status
}

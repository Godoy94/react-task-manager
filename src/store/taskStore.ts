import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Filters, Project, Task, TaskInput, Status, ViewMode } from '../types'
import { EMPTY_FILTERS, normalizeTags } from '../utils/filters'
import { PROJECT_COLORS } from '../utils/constants'
import { buildSeed } from './seed'

export interface TaskState {
  projects: Project[]
  tasks: Task[]
  selectedProjectId: string | null // null = todos os projetos
  view: ViewMode
  filters: Filters
}

export interface TaskActions {
  addTask: (input: TaskInput) => Task
  updateTask: (id: string, patch: Partial<TaskInput>) => void
  deleteTask: (id: string) => void
  moveTask: (id: string, status: Status) => void
  toggleDone: (id: string) => void
  addProject: (name: string, color?: string) => Project
  updateProject: (id: string, patch: Partial<Pick<Project, 'name' | 'color'>>) => void
  deleteProject: (id: string) => void
  selectProject: (id: string | null) => void
  setView: (view: ViewMode) => void
  setFilters: (patch: Partial<Filters>) => void
  clearFilters: () => void
  resetData: () => void
}

export type TaskStore = TaskState & TaskActions

export const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

const initialData = (): Pick<TaskState, 'projects' | 'tasks'> => buildSeed()

export const createInitialState = (): TaskState => ({
  ...initialData(),
  selectedProjectId: null,
  view: 'kanban',
  filters: EMPTY_FILTERS,
})

const now = () => new Date().toISOString()

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      addTask: (input) => {
        const task: Task = {
          ...input,
          title: input.title.trim(),
          tags: normalizeTags(input.tags),
          id: createId(),
          createdAt: now(),
          completedAt: input.status === 'done' ? now() : null,
        }
        set((state) => ({ tasks: [task, ...state.tasks] }))
        return task
      },

      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task
            const next: Task = { ...task, ...patch }
            if (patch.tags) next.tags = normalizeTags(patch.tags)
            if (patch.title !== undefined) next.title = patch.title.trim()
            if (patch.status && patch.status !== task.status) {
              next.completedAt = patch.status === 'done' ? now() : null
            }
            return next
          }),
        })),

      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      moveTask: (id, status) => get().updateTask(id, { status }),

      toggleDone: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        if (task) get().moveTask(id, task.status === 'done' ? 'todo' : 'done')
      },

      addProject: (name, color) => {
        const project: Project = {
          id: createId(),
          name: name.trim(),
          color: color ?? PROJECT_COLORS[get().projects.length % PROJECT_COLORS.length],
          createdAt: now(),
        }
        set((state) => ({ projects: [...state.projects, project], selectedProjectId: project.id }))
        return project
      },

      updateProject: (id, patch) =>
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...patch, name: (patch.name ?? p.name).trim() } : p)),
        })),

      deleteProject: (id) =>
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          tasks: state.tasks.filter((t) => t.projectId !== id),
          selectedProjectId: state.selectedProjectId === id ? null : state.selectedProjectId,
        })),

      selectProject: (id) => set({ selectedProjectId: id }),
      setView: (view) => set({ view }),
      setFilters: (patch) => set((state) => ({ filters: { ...state.filters, ...patch } })),
      clearFilters: () => set({ filters: EMPTY_FILTERS }),
      resetData: () => set({ ...initialData(), selectedProjectId: null, filters: EMPTY_FILTERS }),
    }),
    {
      name: 'taskflow:data',
      version: 1,
      partialize: (state) => ({
        projects: state.projects,
        tasks: state.tasks,
        selectedProjectId: state.selectedProjectId,
        view: state.view,
      }),
    },
  ),
)

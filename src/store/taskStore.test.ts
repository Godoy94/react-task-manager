import { beforeEach, describe, expect, it } from 'vitest'
import type { TaskInput } from '../types'
import { createInitialState, useTaskStore } from './taskStore'

const input: TaskInput = {
  projectId: 'p-pessoal',
  title: '  Nova tarefa  ',
  description: '',
  priority: 'alta',
  dueDate: '2026-12-20',
  tags: ['React', 'react', ' teste '],
  status: 'todo',
}

const state = () => useTaskStore.getState()
const find = (id: string) => state().tasks.find((t) => t.id === id)!

beforeEach(() => {
  localStorage.clear()
  useTaskStore.setState(createInitialState())
})

describe('taskStore: tarefas', () => {
  it('começa com dados de exemplo', () => {
    expect(state().projects.length).toBeGreaterThan(0)
    expect(state().tasks.length).toBeGreaterThan(0)
  })

  it('cria uma tarefa normalizando título e tags', () => {
    const created = state().addTask(input)
    expect(created.title).toBe('Nova tarefa')
    expect(created.tags).toEqual(['react', 'teste'])
    expect(created.completedAt).toBeNull()
    expect(state().tasks[0].id).toBe(created.id)
  })

  it('marca completedAt ao criar já concluída', () => {
    const created = state().addTask({ ...input, status: 'done' })
    expect(created.completedAt).not.toBeNull()
  })

  it('atualiza e limpa completedAt conforme o status', () => {
    const created = state().addTask(input)
    state().updateTask(created.id, { status: 'done', title: 'Editada' })
    expect(find(created.id).title).toBe('Editada')
    expect(find(created.id).completedAt).not.toBeNull()

    state().updateTask(created.id, { status: 'doing' })
    expect(find(created.id).completedAt).toBeNull()
  })

  it('move entre colunas', () => {
    const created = state().addTask(input)
    state().moveTask(created.id, 'doing')
    expect(find(created.id).status).toBe('doing')
  })

  it('alterna concluída/reabrir', () => {
    const created = state().addTask(input)
    state().toggleDone(created.id)
    expect(find(created.id).status).toBe('done')
    expect(find(created.id).completedAt).not.toBeNull()
    state().toggleDone(created.id)
    expect(find(created.id).status).toBe('todo')
    expect(find(created.id).completedAt).toBeNull()
  })

  it('exclui tarefas', () => {
    const created = state().addTask(input)
    state().deleteTask(created.id)
    expect(state().tasks.find((t) => t.id === created.id)).toBeUndefined()
  })
})

describe('taskStore: projetos, filtros e persistência', () => {
  it('cria projeto e o seleciona', () => {
    const project = state().addProject(' Novo ', '#000000')
    expect(project.name).toBe('Novo')
    expect(state().selectedProjectId).toBe(project.id)
  })

  it('exclui projeto junto com suas tarefas e limpa a seleção', () => {
    state().selectProject('p-pessoal')
    state().deleteProject('p-pessoal')
    expect(state().projects.some((p) => p.id === 'p-pessoal')).toBe(false)
    expect(state().tasks.some((t) => t.projectId === 'p-pessoal')).toBe(false)
    expect(state().selectedProjectId).toBeNull()
  })

  it('aplica e limpa filtros', () => {
    state().setFilters({ priority: 'alta' })
    state().setFilters({ tag: 'ia' })
    expect(state().filters).toMatchObject({ priority: 'alta', tag: 'ia' })
    state().clearFilters()
    expect(state().filters).toEqual({ search: '', priority: '', tag: '', status: '' })
  })

  it('persiste dados no localStorage sem os filtros', () => {
    state().addTask({ ...input, title: 'Persistida' })
    state().setView('list')
    state().setFilters({ search: 'abc' })
    const stored = JSON.parse(localStorage.getItem('taskflow:data')!)
    expect(stored.state.tasks.some((t: { title: string }) => t.title === 'Persistida')).toBe(true)
    expect(stored.state.view).toBe('list')
    expect(stored.state.filters).toBeUndefined()
  })

  it('restaura dados de exemplo com resetData', () => {
    state().tasks.forEach((t) => state().deleteTask(t.id))
    expect(state().tasks).toHaveLength(0)
    state().resetData()
    expect(state().tasks.length).toBeGreaterThan(0)
  })
})

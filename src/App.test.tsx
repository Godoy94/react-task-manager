import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { createInitialState, useTaskStore } from './store/taskStore'
import type { Task } from './types'

const mk = (patch: Partial<Task>): Task => ({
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
  ...patch,
})

beforeEach(() => {
  localStorage.clear()
  useTaskStore.setState({
    ...createInitialState(),
    projects: [
      { id: 'p1', name: 'Alpha', color: '#000', createdAt: '' },
      { id: 'p2', name: 'Beta', color: '#fff', createdAt: '' },
    ],
    tasks: [
      mk({ id: 'a', title: 'Revisar código', priority: 'alta', tags: ['review'] }),
      mk({ id: 'b', title: 'Pagar contas', priority: 'baixa', dueDate: '2020-01-01', tags: ['financas'] }),
      mk({ id: 'c', title: 'Estudar IA', projectId: 'p2', status: 'doing' }),
      mk({ id: 'd', title: 'Feita antiga', status: 'done', completedAt: '2020-01-02T00:00:00.000Z' }),
    ],
    view: 'kanban',
    selectedProjectId: null,
  })
})

describe('App', () => {
  it('renderiza o Kanban com as três colunas', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /A fazer/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Em andamento/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Concluída/ })).toBeInTheDocument()
  })

  it('abre nova tarefa com o atalho N', async () => {
    render(<App />)
    await userEvent.keyboard('n')
    expect(screen.getByRole('dialog', { name: 'Nova tarefa' })).toBeInTheDocument()
  })

  it('não dispara atalhos enquanto digita em um campo', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('Buscar tarefas'), 'n')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Buscar tarefas')).toHaveValue('n')
  })

  it('alterna entre visões pelos atalhos 2 e 3', async () => {
    render(<App />)
    await userEvent.keyboard('2')
    expect(screen.getByRole('table', { name: 'Lista de tarefas' })).toBeInTheDocument()
    await userEvent.keyboard('3')
    expect(screen.getByRole('heading', { name: 'Concluídas esta semana' })).toBeInTheDocument()
  })

  it('filtra por busca, prioridade e projeto', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('Buscar tarefas'), 'pagar')
    expect(screen.getByText('Pagar contas')).toBeInTheDocument()
    expect(screen.queryByText('Revisar código')).not.toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Buscar tarefas'))

    await userEvent.selectOptions(screen.getByLabelText('Prioridade'), 'alta')
    expect(screen.getByText('Revisar código')).toBeInTheDocument()
    expect(screen.queryByText('Estudar IA')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await userEvent.click(screen.getByRole('button', { name: /^Beta/ }))
    expect(screen.getByText('Estudar IA')).toBeInTheDocument()
    expect(screen.queryByText('Revisar código')).not.toBeInTheDocument()
  })

  it('destaca tarefas atrasadas', async () => {
    render(<App />)
    await userEvent.keyboard('2')
    const row = screen.getByText('Pagar contas').closest('tr')!
    expect(row).toHaveClass('is-overdue')
    expect(within(row).getByText('(atrasada)')).toBeInTheDocument()
    const done = screen.getByText('Revisar código').closest('tr')!
    expect(done).not.toHaveClass('is-overdue')
  })

  it('conclui tarefa pelo checkbox na lista', async () => {
    render(<App />)
    await userEvent.keyboard('2')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Concluir "Revisar código"' }))
    expect(useTaskStore.getState().tasks.find((t) => t.id === 'a')?.status).toBe('done')
  })

  it('alterna o tema com o atalho D', async () => {
    render(<App />)
    const initial = document.documentElement.dataset.theme
    await userEvent.keyboard('d')
    await userEvent.keyboard('d')
    const after = document.documentElement.dataset.theme
    expect(after).not.toBe(initial)
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createInitialState, useTaskStore } from '../store/taskStore'
import { TaskDialog } from './TaskDialog'

beforeEach(() => {
  localStorage.clear()
  useTaskStore.setState(createInitialState())
})

describe('TaskDialog', () => {
  it('valida o título', async () => {
    render(<TaskDialog onClose={vi.fn()} onSaved={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Criar tarefa' }))
    expect(screen.getByRole('alert')).toHaveTextContent('título')
  })

  it('cria tarefa com prioridade, prazo, tags e status', async () => {
    const onClose = vi.fn()
    const before = useTaskStore.getState().tasks.length
    render(<TaskDialog defaultStatus="doing" onClose={onClose} onSaved={vi.fn()} />)

    await userEvent.type(screen.getByLabelText('Título'), 'Escrever testes')
    await userEvent.click(screen.getByRole('radio', { name: 'Alta' }))
    await userEvent.type(screen.getByLabelText('Prazo'), '2026-12-25')
    await userEvent.type(screen.getByLabelText('Tags'), 'Testes, vitest{Enter}')
    await userEvent.click(screen.getByRole('button', { name: 'Criar tarefa' }))

    const tasks = useTaskStore.getState().tasks
    expect(tasks).toHaveLength(before + 1)
    expect(tasks[0]).toMatchObject({
      title: 'Escrever testes',
      priority: 'alta',
      dueDate: '2026-12-25',
      tags: ['testes', 'vitest'],
      status: 'doing',
    })
    expect(onClose).toHaveBeenCalled()
  })

  it('edita e exige confirmação para excluir', async () => {
    const task = useTaskStore.getState().tasks[0]
    render(<TaskDialog task={task} onClose={vi.fn()} onSaved={vi.fn()} />)
    const title = screen.getByLabelText('Título')
    await userEvent.clear(title)
    await userEvent.type(title, 'Título alterado')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(useTaskStore.getState().tasks.find((t) => t.id === task.id)?.title).toBe('Título alterado')

    render(<TaskDialog task={task} onClose={vi.fn()} onSaved={vi.fn()} />)
    const del = screen.getAllByRole('button', { name: 'Excluir' })[0]
    await userEvent.click(del)
    expect(useTaskStore.getState().tasks.some((t) => t.id === task.id)).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar exclusão' }))
    expect(useTaskStore.getState().tasks.some((t) => t.id === task.id)).toBe(false)
  })
})

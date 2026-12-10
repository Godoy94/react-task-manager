import { useId, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTaskStore } from '../store/taskStore'
import type { Priority, Status, Task } from '../types'
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../utils/constants'
import { normalizeTags } from '../utils/filters'
import { Modal } from './Modal'

interface Props {
  task?: Task
  defaultProjectId?: string
  defaultStatus?: Status
  onClose: () => void
  onSaved: (message: string) => void
}

export function TaskDialog({ task, defaultProjectId, defaultStatus = 'todo', onClose, onSaved }: Props) {
  const projects = useTaskStore((s) => s.projects)
  const addTask = useTaskStore((s) => s.addTask)
  const updateTask = useTaskStore((s) => s.updateTask)
  const deleteTask = useTaskStore((s) => s.deleteTask)
  const formId = useId()

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'media')
  const [status, setStatus] = useState<Status>(task?.status ?? defaultStatus)
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [projectId, setProjectId] = useState(task?.projectId ?? defaultProjectId ?? projects[0]?.id ?? '')
  const [tags, setTags] = useState<string[]>(task?.tags ?? [])
  const [tagInput, setTagInput] = useState('')
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const commitTag = () => {
    if (!tagInput.trim()) return
    setTags((t) => normalizeTags([...t, ...tagInput.split(',')]))
    setTagInput('')
  }

  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commitTag()
    } else if (e.key === 'Backspace' && !tagInput && tags.length) {
      setTags((t) => t.slice(0, -1))
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      setError('Informe um título com pelo menos 2 caracteres.')
      return
    }
    if (!projectId) {
      setError('Crie um projeto antes de adicionar tarefas.')
      return
    }
    const input = {
      projectId,
      title,
      description: description.trim(),
      priority,
      status,
      dueDate: dueDate || null,
      tags: normalizeTags([...tags, ...tagInput.split(',')]),
    }
    if (task) {
      updateTask(task.id, input)
      onSaved('Tarefa atualizada')
    } else {
      addTask(input)
      onSaved('Tarefa criada')
    }
    onClose()
  }

  const handleDelete = () => {
    if (!task) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    deleteTask(task.id)
    onSaved('Tarefa excluída')
    onClose()
  }

  return (
    <Modal title={task ? 'Editar tarefa' : 'Nova tarefa'} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="form">
        <div className="field">
          <label htmlFor={`${formId}-title`}>Título</label>
          <input
            id={`${formId}-title`}
            className="input"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            autoFocus
            maxLength={120}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${formId}-error` : undefined}
            placeholder="O que precisa ser feito?"
          />
        </div>
        <div className="field">
          <label htmlFor={`${formId}-desc`}>Descrição</label>
          <textarea id={`${formId}-desc`} className="input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
        </div>
        <div className="form__grid">
          <div className="field">
            <label htmlFor={`${formId}-project`}>Projeto</label>
            <select id={`${formId}-project`} className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`${formId}-due`}>Prazo</label>
            <input id={`${formId}-due`} type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <fieldset className="field fieldset">
            <legend>Prioridade</legend>
            <div className="segmented">
              {PRIORITIES.map((p) => (
                <label key={p} className={`segmented__item segmented__item--${p} ${priority === p ? 'is-active' : ''}`}>
                  <input type="radio" name={`${formId}-priority`} value={p} checked={priority === p} onChange={() => setPriority(p)} />
                  {PRIORITY_LABELS[p]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor={`${formId}-status`}>Status</label>
            <select id={`${formId}-status`} className="input" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor={`${formId}-tags`}>Tags</label>
          <div className="tag-input input">
            {tags.map((tag) => (
              <span key={tag} className="tag tag--removable">
                #{tag}
                <button type="button" aria-label={`Remover tag ${tag}`} onClick={() => setTags((t) => t.filter((x) => x !== tag))}>
                  ×
                </button>
              </span>
            ))}
            <input
              id={`${formId}-tags`}
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={onTagKey}
              onBlur={commitTag}
              placeholder={tags.length ? '' : 'Digite e pressione Enter'}
            />
          </div>
        </div>
        {error && (
          <p id={`${formId}-error`} className="form__error" role="alert">
            {error}
          </p>
        )}
        <footer className="modal__footer">
          {task && (
            <button type="button" className="btn btn--danger-text btn--ghost" onClick={handleDelete}>
              {confirmDelete ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--primary">
            {task ? 'Salvar' : 'Criar tarefa'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}

import { useId, useState, type FormEvent } from 'react'
import { useTaskStore } from '../store/taskStore'
import type { Project } from '../types'
import { PROJECT_COLORS } from '../utils/constants'
import { Modal } from './Modal'

interface Props {
  project?: Project
  onClose: () => void
  onSaved: (message: string) => void
}

export function ProjectDialog({ project, onClose, onSaved }: Props) {
  const addProject = useTaskStore((s) => s.addProject)
  const updateProject = useTaskStore((s) => s.updateProject)
  const deleteProject = useTaskStore((s) => s.deleteProject)
  const taskCount = useTaskStore((s) => s.tasks.filter((t) => t.projectId === project?.id).length)
  const id = useId()

  const [name, setName] = useState(project?.name ?? '')
  const [color, setColor] = useState(project?.color ?? PROJECT_COLORS[0])
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Informe o nome do projeto.')
      return
    }
    if (project) {
      updateProject(project.id, { name, color })
      onSaved('Projeto atualizado')
    } else {
      addProject(name, color)
      onSaved('Projeto criado')
    }
    onClose()
  }

  const handleDelete = () => {
    if (!project) return
    if (!confirmDelete) return setConfirmDelete(true)
    deleteProject(project.id)
    onSaved('Projeto excluído')
    onClose()
  }

  return (
    <Modal title={project ? 'Editar projeto' : 'Novo projeto'} onClose={onClose} size="sm">
      <form onSubmit={onSubmit} noValidate className="form">
        <div className="field">
          <label htmlFor={`${id}-name`}>Nome</label>
          <input
            id={`${id}-name`}
            className="input"
            value={name}
            maxLength={40}
            autoFocus
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            aria-invalid={Boolean(error)}
          />
          {error && (
            <p className="form__error" role="alert">
              {error}
            </p>
          )}
        </div>
        <fieldset className="field fieldset">
          <legend>Cor</legend>
          <div className="color-picker">
            {PROJECT_COLORS.map((c) => (
              <label key={c} className={`color-picker__item ${color === c ? 'is-active' : ''}`} style={{ background: c }}>
                <input type="radio" name={`${id}-color`} value={c} checked={color === c} onChange={() => setColor(c)} />
                <span className="sr-only">Cor {c}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {project && confirmDelete && (
          <p className="form__error" role="alert">
            Isso excluirá o projeto e {taskCount === 1 ? '1 tarefa' : `${taskCount} tarefas`}. Clique novamente para confirmar.
          </p>
        )}
        <footer className="modal__footer">
          {project && (
            <button type="button" className="btn btn--danger-text btn--ghost" onClick={handleDelete}>
              {confirmDelete ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--primary">
            Salvar
          </button>
        </footer>
      </form>
    </Modal>
  )
}

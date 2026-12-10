import type { Project, Status, Task } from '../types'
import { STATUSES, STATUS_LABELS } from '../utils/constants'
import { isOverdue } from '../utils/dates'
import { DueDate, PriorityBadge, TagList } from './Badges'

interface Props {
  tasks: Task[]
  projects: Project[]
  showProject: boolean
  onEdit: (task: Task) => void
  onTagClick: (tag: string) => void
  onStatusChange: (taskId: string, status: Status) => void
  onDelete: (task: Task) => void
}

export function ListView({ tasks, projects, showProject, onEdit, onTagClick, onStatusChange, onDelete }: Props) {
  if (tasks.length === 0) return <p className="empty">Nenhuma tarefa encontrada.</p>
  return (
    <div className="table-wrap card">
      <table className="table">
        <caption className="sr-only">Lista de tarefas</caption>
        <thead>
          <tr>
            <th scope="col" className="col-check">
              <span className="sr-only">Concluída</span>
            </th>
            <th scope="col">Tarefa</th>
            {showProject && <th scope="col">Projeto</th>}
            <th scope="col">Prioridade</th>
            <th scope="col">Prazo</th>
            <th scope="col">Status</th>
            <th scope="col" className="col-actions">
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const project = projects.find((p) => p.id === task.projectId)
            const overdue = isOverdue(task.dueDate, task.status)
            return (
              <tr key={task.id} className={overdue ? 'is-overdue' : ''}>
                <td className="col-check" data-label="Concluída">
                  <input
                    type="checkbox"
                    checked={task.status === 'done'}
                    onChange={() => onStatusChange(task.id, task.status === 'done' ? 'todo' : 'done')}
                    aria-label={task.status === 'done' ? `Reabrir "${task.title}"` : `Concluir "${task.title}"`}
                  />
                </td>
                <td data-label="Tarefa">
                  <button type="button" className={`task-title ${task.status === 'done' ? 'is-done' : ''}`} onClick={() => onEdit(task)}>
                    {task.title}
                  </button>
                  <TagList tags={task.tags} onClick={onTagClick} />
                </td>
                {showProject && (
                  <td data-label="Projeto">
                    {project && (
                      <span className="project-chip">
                        <span className="dot" style={{ background: project.color }} aria-hidden="true" /> {project.name}
                      </span>
                    )}
                  </td>
                )}
                <td data-label="Prioridade">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td data-label="Prazo">{task.dueDate ? <DueDate dueDate={task.dueDate} status={task.status} /> : <span className="muted">—</span>}</td>
                <td data-label="Status">
                  <label className="sr-only" htmlFor={`status-${task.id}`}>
                    Status de "{task.title}"
                  </label>
                  <select
                    id={`status-${task.id}`}
                    className={`input input--sm status-select status-select--${task.status}`}
                    value={task.status}
                    onChange={(e) => onStatusChange(task.id, e.target.value as Status)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="col-actions" data-label="">
                  <div className="row-actions">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => onEdit(task)} aria-label={`Editar "${task.title}"`}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm btn--danger-text"
                      onClick={() => onDelete(task)}
                      aria-label={`Excluir "${task.title}"`}
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Project, Task } from '../types'
import { isOverdue } from '../utils/dates'
import { DueDate, PriorityBadge, StatusBadge, TagList } from './Badges'

interface CardProps {
  task: Task
  project?: Project
  onEdit: (task: Task) => void
  onTagClick?: (tag: string) => void
  onToggleDone?: (task: Task) => void
  showStatus?: boolean
}

export function TaskContent({ task, project, onEdit, onTagClick, onToggleDone, showStatus }: CardProps) {
  return (
    <>
      <div className="task-card__top">
        {onToggleDone && (
          <label className="check">
            <input
              type="checkbox"
              checked={task.status === 'done'}
              onChange={() => onToggleDone(task)}
              aria-label={task.status === 'done' ? `Reabrir "${task.title}"` : `Concluir "${task.title}"`}
            />
          </label>
        )}
        <button type="button" className={`task-title ${task.status === 'done' ? 'is-done' : ''}`} onClick={() => onEdit(task)}>
          {task.title}
        </button>
      </div>
      {task.description && <p className="task-card__desc">{task.description}</p>}
      <TagList tags={task.tags} onClick={onTagClick} />
      <div className="task-card__meta">
        <PriorityBadge priority={task.priority} />
        {showStatus && <StatusBadge status={task.status} />}
        <DueDate dueDate={task.dueDate} status={task.status} />
        {project && (
          <span className="project-chip">
            <span className="dot" style={{ background: project.color }} aria-hidden="true" /> {project.name}
          </span>
        )}
      </div>
    </>
  )
}

export function KanbanCard({ task, project, onEdit, onTagClick }: Omit<CardProps, 'onToggleDone' | 'showStatus'>) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  const overdue = isOverdue(task.dueDate, task.status)
  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`task-card ${isDragging ? 'is-dragging' : ''} ${overdue ? 'is-overdue' : ''}`}
      {...attributes}
      {...listeners}
    >
      <TaskContent task={task} project={project} onEdit={onEdit} onTagClick={onTagClick} />
    </article>
  )
}

/** Versão estática do card usada no DragOverlay. */
export function TaskCardPreview({ task, project }: { task: Task; project?: Project }) {
  return (
    <article className="task-card is-overlay">
      <TaskContent task={task} project={project} onEdit={() => {}} />
    </article>
  )
}

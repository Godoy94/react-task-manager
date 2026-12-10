import type { Priority, Status } from '../types'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/constants'
import { formatDueDate, isOverdue } from '../utils/dates'

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`badge badge--priority-${priority}`}>
      <span aria-hidden="true">●</span> {PRIORITY_LABELS[priority]}
    </span>
  )
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`badge badge--status-${status}`}>{STATUS_LABELS[status]}</span>
}

export function TagList({ tags, onClick }: { tags: string[]; onClick?: (tag: string) => void }) {
  if (tags.length === 0) return null
  return (
    <ul className="tags" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag}>
          {onClick ? (
            <button type="button" className="tag" onClick={() => onClick(tag)}>
              #{tag}
            </button>
          ) : (
            <span className="tag">#{tag}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

export function DueDate({ dueDate, status }: { dueDate: string | null; status: Status }) {
  if (!dueDate) return null
  const overdue = isOverdue(dueDate, status)
  return (
    <span className={`due ${overdue ? 'due--overdue' : ''}`} title={overdue ? 'Tarefa atrasada' : 'Prazo'}>
      <span aria-hidden="true">{overdue ? '⚠' : '📅'}</span> {formatDueDate(dueDate)}
      {overdue && <span className="sr-only">(atrasada)</span>}
    </span>
  )
}

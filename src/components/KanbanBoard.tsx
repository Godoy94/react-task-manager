import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
    type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import type { Project, Status, Task } from '../types'
import { STATUSES, STATUS_LABELS } from '../utils/constants'
import { KanbanCard, TaskCardPreview } from './TaskCard'

interface Props {
  tasks: Task[]
  projects: Project[]
  showProject: boolean
  onMove: (taskId: string, status: Status) => void
  onEdit: (task: Task) => void
  onTagClick: (tag: string) => void
  onAddToColumn: (status: Status) => void
}

function Column({
  status,
  tasks,
  projects,
  showProject,
  onEdit,
  onTagClick,
  onAddToColumn,
}: { status: Status } & Omit<Props, 'onMove' | 'tasks'> & { tasks: Task[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${status}`, data: { status } })
  return (
    <section ref={setNodeRef} className={`column column--${status} ${isOver ? 'is-over' : ''}`} aria-labelledby={`col-${status}`}>
      <header className="column__header">
        <h2 id={`col-${status}`}>
          <span className="column__dot" aria-hidden="true" /> {STATUS_LABELS[status]}
          <span className="count">{tasks.length}</span>
        </h2>
        <button
          type="button"
          className="icon-btn"
          aria-label={`Nova tarefa em ${STATUS_LABELS[status]}`}
          onClick={() => onAddToColumn(status)}
        >
          +
        </button>
      </header>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="column__body">
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              project={showProject ? projects.find((p) => p.id === task.projectId) : undefined}
              onEdit={onEdit}
              onTagClick={onTagClick}
            />
          ))}
          {tasks.length === 0 && <p className="column__empty">Arraste tarefas para cá</p>}
        </div>
      </SortableContext>
    </section>
  )
}

export function KanbanBoard({ tasks, projects, showProject, onMove, onEdit, onTagClick, onAddToColumn }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const statusOf = (id: string | null): Status | null => {
    if (!id) return null
    if (id.startsWith('column:')) return id.slice(7) as Status
    return tasks.find((t) => t.id === id)?.status ?? null
  }

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id))

  const finish = () => {
    setActiveId(null)
  }

  const onDragEnd = (e: DragEndEvent) => {
    const taskId = String(e.active.id)
    const target = statusOf(e.over ? String(e.over.id) : null)
    const current = tasks.find((t) => t.id === taskId)?.status
    finish()
    if (target && current && target !== current) onMove(taskId, target)
  }

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : undefined

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={finish}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => `Tarefa ${tasks.find((t) => t.id === active.id)?.title} levantada.`,
          onDragOver: ({ over }) =>
            over ? `Sobre a coluna ${STATUS_LABELS[statusOf(String(over.id)) as Status]}.` : undefined,
          onDragEnd: ({ over }) =>
            over ? `Tarefa movida para ${STATUS_LABELS[statusOf(String(over.id)) as Status]}.` : 'Movimento cancelado.',
          onDragCancel: () => 'Movimento cancelado.',
        },
      }}
    >
      <div className="board">
        {STATUSES.map((status) => (
          <Column
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status)}
            projects={projects}
            showProject={showProject}
            onEdit={onEdit}
            onTagClick={onTagClick}
            onAddToColumn={onAddToColumn}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <TaskCardPreview
            task={activeTask}
            project={showProject ? projects.find((p) => p.id === activeTask.projectId) : undefined}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

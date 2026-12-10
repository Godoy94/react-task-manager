import { useTaskStore } from '../store/taskStore'
import type { Project } from '../types'
import { isOverdue } from '../utils/dates'

interface Props {
  open: boolean
  onClose: () => void
  onNewProject: () => void
  onEditProject: (project: Project) => void
  onShowShortcuts: () => void
}

export function Sidebar({ open, onClose, onNewProject, onEditProject, onShowShortcuts }: Props) {
  const projects = useTaskStore((s) => s.projects)
  const tasks = useTaskStore((s) => s.tasks)
  const selected = useTaskStore((s) => s.selectedProjectId)
  const selectProject = useTaskStore((s) => s.selectProject)

  const pending = (projectId?: string) =>
    tasks.filter((t) => t.status !== 'done' && (projectId === undefined || t.projectId === projectId)).length
  const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length

  const select = (id: string | null) => {
    selectProject(id)
    onClose()
  }

  return (
    <>
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Projetos">
        <div className="sidebar__brand">
          <span className="logo" aria-hidden="true">
            ✓
          </span>
          <strong>TaskFlow</strong>
        </div>
        <nav>
          <ul>
            <li>
              <button type="button" className={`nav-item ${selected === null ? 'is-active' : ''}`} onClick={() => select(null)} aria-current={selected === null ? 'page' : undefined}>
                <span className="dot dot--all" aria-hidden="true" />
                <span className="nav-item__label">Todos os projetos</span>
                <span className="count">{pending()}</span>
              </button>
            </li>
          </ul>
          <div className="sidebar__section">
            <h2>Projetos</h2>
            <button type="button" className="icon-btn" aria-label="Novo projeto" onClick={onNewProject}>
              +
            </button>
          </div>
          <ul>
            {projects.map((project) => (
              <li key={project.id} className="project-row">
                <button
                  type="button"
                  className={`nav-item ${selected === project.id ? 'is-active' : ''}`}
                  onClick={() => select(project.id)}
                  aria-current={selected === project.id ? 'page' : undefined}
                >
                  <span className="dot" style={{ background: project.color }} aria-hidden="true" />
                  <span className="nav-item__label">{project.name}</span>
                  <span className="count">{pending(project.id)}</span>
                </button>
                <button type="button" className="icon-btn project-row__edit" aria-label={`Editar projeto ${project.name}`} onClick={() => onEditProject(project)}>
                  ✎
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar__footer">
          {overdueCount > 0 && (
            <p className="overdue-summary">
              ⚠ {overdueCount} {overdueCount === 1 ? 'tarefa atrasada' : 'tarefas atrasadas'}
            </p>
          )}
          <button type="button" className="link-btn" onClick={onShowShortcuts}>
            ⌨ Atalhos de teclado
          </button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={onClose} aria-hidden="true" />}
    </>
  )
}

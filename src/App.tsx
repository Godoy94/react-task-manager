import { useCallback, useMemo, useRef, useState } from 'react'
import { KanbanBoard } from './components/KanbanBoard'
import { ListView } from './components/ListView'
import { isModalOpen } from './utils/modal'
import { ProjectDialog } from './components/ProjectDialog'
import { ShortcutsDialog } from './components/ShortcutsDialog'
import { Sidebar } from './components/Sidebar'
import { StatsPanel } from './components/StatsPanel'
import { TaskDialog } from './components/TaskDialog'
import { useToastMessage } from './hooks/useToastMessage'
import { Toolbar } from './components/Toolbar'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useTheme } from './hooks/useTheme'
import { useTaskStore } from './store/taskStore'
import type { Project, Status, Task } from './types'
import { filterTasks, sortTasks } from './utils/filters'

type Dialog =
  | { type: 'task'; task?: Task; status?: Status }
  | { type: 'project'; project?: Project }
  | { type: 'shortcuts' }
  | null

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const THEME_ICONS = { light: '☀', dark: '☾', system: '◐' } as const
const THEME_LABELS = { light: 'claro', dark: 'escuro', system: 'do sistema' } as const

export default function App() {
  const tasks = useTaskStore((s) => s.tasks)
  const projects = useTaskStore((s) => s.projects)
  const selectedProjectId = useTaskStore((s) => s.selectedProjectId)
  const view = useTaskStore((s) => s.view)
  const setView = useTaskStore((s) => s.setView)
  const filters = useTaskStore((s) => s.filters)
  const setFilters = useTaskStore((s) => s.setFilters)
  const moveTask = useTaskStore((s) => s.moveTask)
  const { theme, cycleTheme } = useTheme()
  const toast = useToastMessage()

  const [dialog, setDialog] = useState<Dialog>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  const selectedProject = projects.find((p) => p.id === selectedProjectId)
  const projectTasks = useMemo(
    () => (selectedProjectId ? tasks.filter((t) => t.projectId === selectedProjectId) : tasks),
    [tasks, selectedProjectId],
  )
  const visibleTasks = useMemo(() => sortTasks(filterTasks(projectTasks, filters)), [projectTasks, filters])

  const closeDialog = useCallback(() => setDialog(null), [])
  const openNewTask = useCallback((status?: Status) => setDialog({ type: 'task', status }), [])

  const shortcuts = useMemo(
    () => ({
      n: () => !isModalOpen() && openNewTask(),
      p: () => !isModalOpen() && setDialog({ type: 'project' }),
      '/': () => !isModalOpen() && searchRef.current?.focus(),
      '1': () => setView('kanban'),
      '2': () => setView('list'),
      '3': () => setView('stats'),
      d: cycleTheme,
      '?': () => !isModalOpen() && setDialog({ type: 'shortcuts' }),
    }),
    [openNewTask, setView, cycleTheme],
  )
  useKeyboardShortcuts(shortcuts)

  const onEditTask = (task: Task) => setDialog({ type: 'task', task })
  const onTagClick = (tag: string) => setFilters({ tag: filters.tag === tag ? '' : tag })
  const onStatusChange = (id: string, status: Status) => {
    moveTask(id, status)
    toast.show(status === 'done' ? 'Tarefa concluída 🎉' : 'Status atualizado')
  }

  return (
    <div className="shell">
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewProject={() => setDialog({ type: 'project' })}
        onEditProject={(project) => setDialog({ type: 'project', project })}
        onShowShortcuts={() => setDialog({ type: 'shortcuts' })}
      />
      <div className="main">
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" aria-label="Abrir projetos" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen((v) => !v)}>
            ☰
          </button>
          <div className="topbar__title">
            <h1>
              {selectedProject && <span className="dot" style={{ background: selectedProject.color }} aria-hidden="true" />}
              {selectedProject?.name ?? 'Todas as tarefas'}
            </h1>
            <small>
              {plural(visibleTasks.filter((t) => t.status !== 'done').length, 'pendente', 'pendentes')} · {visibleTasks.length} no total
            </small>
          </div>
          <div className="topbar__actions">
            <button
              type="button"
              className="icon-btn"
              onClick={cycleTheme}
              aria-label={`Tema ${THEME_LABELS[theme]}. Clique para alternar`}
              title={`Tema ${THEME_LABELS[theme]} (atalho D)`}
            >
              {THEME_ICONS[theme]}
            </button>
            <button type="button" className="btn btn--primary" onClick={() => openNewTask()} disabled={projects.length === 0}>
              + Nova tarefa <kbd className="kbd-hint">N</kbd>
            </button>
          </div>
        </header>

        <main id="conteudo" className="content" tabIndex={-1}>
          <Toolbar searchRef={searchRef} />

          {projects.length === 0 ? (
            <div className="empty card">
              <p>Você ainda não tem projetos.</p>
              <button type="button" className="btn btn--primary" onClick={() => setDialog({ type: 'project' })}>
                Criar primeiro projeto
              </button>
            </div>
          ) : view === 'kanban' ? (
            <KanbanBoard
              tasks={visibleTasks}
              projects={projects}
              showProject={!selectedProjectId}
              onMove={onStatusChange}
              onEdit={onEditTask}
              onTagClick={onTagClick}
              onAddToColumn={(status) => openNewTask(status)}
            />
          ) : view === 'list' ? (
            <ListView
              tasks={visibleTasks}
              projects={projects}
              showProject={!selectedProjectId}
              onEdit={onEditTask}
              onTagClick={onTagClick}
              onStatusChange={onStatusChange}
              onDelete={(task) => setDialog({ type: 'task', task })}
            />
          ) : (
            <StatsPanel tasks={projectTasks} projects={selectedProject ? [selectedProject] : projects} scopeLabel={selectedProject?.name ?? 'Todos os projetos'} />
          )}
        </main>
      </div>

      {dialog?.type === 'task' && (
        <TaskDialog
          task={dialog.task}
          defaultStatus={dialog.status}
          defaultProjectId={selectedProjectId ?? undefined}
          onClose={closeDialog}
          onSaved={toast.show}
        />
      )}
      {dialog?.type === 'project' && <ProjectDialog project={dialog.project} onClose={closeDialog} onSaved={toast.show} />}
      {dialog?.type === 'shortcuts' && <ShortcutsDialog onClose={closeDialog} />}
      <div className="toast-region" role="status" aria-live="polite">
        {toast.message && <div className="toast">{toast.message}</div>}
      </div>
    </div>
  )
}

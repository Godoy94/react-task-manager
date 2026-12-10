import type { RefObject } from 'react'
import { useTaskStore } from '../store/taskStore'
import type { Priority, Status, ViewMode } from '../types'
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../utils/constants'
import { collectTags, hasActiveFilters } from '../utils/filters'

const views: { value: ViewMode; label: string; icon: string }[] = [
  { value: 'kanban', label: 'Kanban', icon: '▦' },
  { value: 'list', label: 'Lista', icon: '☰' },
  { value: 'stats', label: 'Estatísticas', icon: '◔' },
]

export function Toolbar({ searchRef }: { searchRef: RefObject<HTMLInputElement> }) {
  const filters = useTaskStore((s) => s.filters)
  const setFilters = useTaskStore((s) => s.setFilters)
  const clearFilters = useTaskStore((s) => s.clearFilters)
  const tasks = useTaskStore((s) => s.tasks)
  const view = useTaskStore((s) => s.view)
  const setView = useTaskStore((s) => s.setView)
  const tags = collectTags(tasks)

  return (
    <div className="toolbar">
      <div className="toolbar__filters" role="search">
        <label className="sr-only" htmlFor="search">
          Buscar tarefas
        </label>
        <input
          id="search"
          ref={searchRef}
          type="search"
          className="input search"
          placeholder="Buscar (atalho /)"
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
        />
        <label className="sr-only" htmlFor="f-priority">
          Prioridade
        </label>
        <select id="f-priority" className="input" value={filters.priority} onChange={(e) => setFilters({ priority: e.target.value as Priority | '' })}>
          <option value="">Prioridade: todas</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="f-tag">
          Tag
        </label>
        <select id="f-tag" className="input" value={filters.tag} onChange={(e) => setFilters({ tag: e.target.value })}>
          <option value="">Tag: todas</option>
          {tags.map((t) => (
            <option key={t} value={t}>
              #{t}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="f-status">
          Status
        </label>
        <select id="f-status" className="input" value={filters.status} onChange={(e) => setFilters({ status: e.target.value as Status | '' })}>
          <option value="">Status: todos</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        {hasActiveFilters(filters) && (
          <button type="button" className="btn btn--ghost" onClick={clearFilters}>
            Limpar filtros
          </button>
        )}
      </div>
      <div className="view-switch" role="group" aria-label="Modo de visualização">
        {views.map((v) => (
          <button
            key={v.value}
            type="button"
            className={view === v.value ? 'is-active' : ''}
            aria-pressed={view === v.value}
            onClick={() => setView(v.value)}
          >
            <span aria-hidden="true">{v.icon}</span> {v.label}
          </button>
        ))}
      </div>
    </div>
  )
}

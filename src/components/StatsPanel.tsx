import { useMemo } from 'react'
import type { Project, Task } from '../types'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/constants'
import { computeStats } from '../utils/stats'

const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)

export function StatsPanel({ tasks, projects, scopeLabel }: { tasks: Task[]; projects: Project[]; scopeLabel: string }) {
  const stats = useMemo(() => computeStats(tasks, projects), [tasks, projects])

  return (
    <div className="stats">
      <div className="kpi-grid">
        <article className="kpi">
          <h2>Concluídas esta semana</h2>
          <p className="kpi__value">{stats.completedThisWeek}</p>
          <small>Desde segunda-feira</small>
        </article>
        <article className="kpi">
          <h2>Tarefas</h2>
          <p className="kpi__value">{stats.total}</p>
          <small>{stats.completed} concluídas</small>
        </article>
        <article className="kpi">
          <h2>Taxa de conclusão</h2>
          <p className="kpi__value">{pct(stats.completed, stats.total)}%</p>
          <small>{scopeLabel}</small>
        </article>
        <article className={`kpi ${stats.overdue ? 'kpi--warn' : ''}`}>
          <h2>Atrasadas</h2>
          <p className="kpi__value">{stats.overdue}</p>
          <small>Prazo vencido e não concluídas</small>
        </article>
      </div>

      <div className="grid-2">
        <section className="card" aria-labelledby="stats-priority">
          <h2 id="stats-priority">Por prioridade</h2>
          <ul className="bars">
            {stats.byPriority.map(({ priority, total, done }) => (
              <li key={priority}>
                <div className="bars__label">
                  <span>{PRIORITY_LABELS[priority]}</span>
                  <span className="muted">
                    {done}/{total} concluídas
                  </span>
                </div>
                <div className="bar" role="img" aria-label={`${PRIORITY_LABELS[priority]}: ${total} tarefas, ${done} concluídas`}>
                  <div className={`bar__fill bar__fill--${priority}`} style={{ width: `${pct(total, stats.total)}%` }}>
                    <div className="bar__done" style={{ width: `${pct(done, total)}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card" aria-labelledby="stats-status">
          <h2 id="stats-status">Por status</h2>
          <ul className="bars">
            {stats.byStatus.map(({ status, total }) => (
              <li key={status}>
                <div className="bars__label">
                  <span>{STATUS_LABELS[status]}</span>
                  <span className="muted">{total}</span>
                </div>
                <div className="bar" role="img" aria-label={`${STATUS_LABELS[status]}: ${total} tarefas`}>
                  <div className={`bar__fill bar__fill--status-${status}`} style={{ width: `${pct(total, stats.total)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card" aria-labelledby="stats-project">
        <h2 id="stats-project">Progresso por projeto</h2>
        <ul className="bars">
          {stats.byProject.map(({ project, total, done }) => (
            <li key={project.id}>
              <div className="bars__label">
                <span>
                  <span className="dot" style={{ background: project.color }} aria-hidden="true" /> {project.name}
                </span>
                <span className="muted">
                  {done}/{total} ({pct(done, total)}%)
                </span>
              </div>
              <div className="bar" role="img" aria-label={`${project.name}: ${pct(done, total)}% concluído`}>
                <div className="bar__fill" style={{ width: `${pct(done, total)}%`, background: project.color }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

import type { Project, Task } from '../types'
import { addDays, toISODate } from '../utils/dates'

/** Dados de exemplo gerados em relação à data atual, para que prazos fiquem realistas. */
export function buildSeed(now = new Date()): { projects: Project[]; tasks: Task[] } {
  const iso = (d: Date) => d.toISOString()
  const day = (offset: number) => toISODate(addDays(now, offset))
  const daysAgo = (n: number) => iso(addDays(now, -n))

  const projects: Project[] = [
    { id: 'p-pessoal', name: 'Pessoal', color: '#6366f1', createdAt: daysAgo(30) },
    { id: 'p-trabalho', name: 'Trabalho', color: '#ec4899', createdAt: daysAgo(25) },
    { id: 'p-estudos', name: 'Estudos de IA', color: '#10b981', createdAt: daysAgo(20) },
  ]

  const make = (t: Omit<Task, 'createdAt' | 'completedAt'> & { completedDaysAgo?: number; createdDaysAgo?: number }): Task => {
    const { completedDaysAgo, createdDaysAgo = 10, ...rest } = t
    return {
      ...rest,
      createdAt: daysAgo(createdDaysAgo),
      completedAt: rest.status === 'done' ? daysAgo(completedDaysAgo ?? 0) : null,
    }
  }

  const tasks: Task[] = [
    make({ id: 't1', projectId: 'p-trabalho', title: 'Revisar PR do checkout', description: 'Validar fluxo de pagamento Pix e mensagens de erro.', priority: 'alta', dueDate: day(0), tags: ['code-review', 'react'], status: 'doing' }),
    make({ id: 't2', projectId: 'p-trabalho', title: 'Criar componente de tabela responsiva', description: 'Tabela do backoffice vira cartões no celular.', priority: 'media', dueDate: day(2), tags: ['react', 'ui'], status: 'todo' }),
    make({ id: 't3', projectId: 'p-trabalho', title: 'Configurar CI com GitHub Actions', description: '', priority: 'baixa', dueDate: day(-3), tags: ['devops'], status: 'done', completedDaysAgo: 1 }),
    make({ id: 't4', projectId: 'p-trabalho', title: 'Corrigir bug no filtro de pedidos', description: 'Filtro por status ignora pedidos cancelados.', priority: 'alta', dueDate: day(-1), tags: ['bug'], status: 'todo' }),
    make({ id: 't5', projectId: 'p-pessoal', title: 'Pagar contas do mês', description: 'Luz, internet e cartão.', priority: 'alta', dueDate: day(-2), tags: ['financas'], status: 'todo' }),
    make({ id: 't6', projectId: 'p-pessoal', title: 'Agendar revisão do carro', description: '', priority: 'baixa', dueDate: day(10), tags: ['casa'], status: 'todo' }),
    make({ id: 't7', projectId: 'p-pessoal', title: 'Atualizar portfólio no GitHub', description: 'Adicionar projetos novos e screenshots.', priority: 'media', dueDate: day(3), tags: ['carreira'], status: 'doing' }),
    make({ id: 't8', projectId: 'p-estudos', title: 'Terminar curso de fundamentos de IA', description: 'IBM SkillsBuild.', priority: 'media', dueDate: day(5), tags: ['ia', 'curso'], status: 'doing' }),
    make({ id: 't9', projectId: 'p-estudos', title: 'Praticar prompt engineering', description: 'Testar técnicas de few-shot.', priority: 'baixa', dueDate: null, tags: ['ia'], status: 'todo' }),
    make({ id: 't10', projectId: 'p-estudos', title: 'Ler capítulo de álgebra linear', description: '', priority: 'baixa', dueDate: day(-8), tags: ['estudo'], status: 'done', completedDaysAgo: 6 }),
    make({ id: 't11', projectId: 'p-estudos', title: 'Montar mini projeto com agente de IA', description: 'Usar IA para validar features.', priority: 'alta', dueDate: day(7), tags: ['ia', 'projeto'], status: 'todo' }),
    make({ id: 't12', projectId: 'p-trabalho', title: 'Documentar componentes compartilhados', description: '', priority: 'media', dueDate: null, tags: ['devops'], status: 'done', completedDaysAgo: 0 }),
  ]
  return { projects, tasks }
}

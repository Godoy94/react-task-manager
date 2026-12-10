const pad = (n: number) => String(n).padStart(2, '0')

/** Converte um Date local para yyyy-mm-dd. */
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Lê yyyy-mm-dd como data local (meia-noite). */
export const fromISODate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (d: Date, days: number) => {
  const copy = new Date(d)
  copy.setDate(copy.getDate() + days)
  return copy
}

/** Início da semana (segunda-feira) às 00:00. */
export const startOfWeek = (d: Date) => {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = (copy.getDay() + 6) % 7
  copy.setDate(copy.getDate() - day)
  return copy
}

export function isOverdue(dueDate: string | null, status: string, today = new Date()): boolean {
  if (!dueDate || status === 'done') return false
  return dueDate < toISODate(today)
}

export function formatDueDate(dueDate: string, today = new Date()): string {
  const todayIso = toISODate(today)
  if (dueDate === todayIso) return 'Hoje'
  if (dueDate === toISODate(addDays(today, 1))) return 'Amanhã'
  if (dueDate === toISODate(addDays(today, -1))) return 'Ontem'
  const date = fromISODate(dueDate)
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    ...(date.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
  })
    .format(date)
    .replace('.', '')
}

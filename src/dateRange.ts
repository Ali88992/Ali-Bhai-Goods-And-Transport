import { formatDate, formatMonthLabel, localDate } from './calculations'

export type DatePreset = 'month' | 'today' | 'yesterday' | 'week' | 'last7' | 'last30' | 'year' | 'custom'

export interface DateRange { preset: DatePreset; from: string; to: string }

export const datePresets: { id: DatePreset; label: string }[] = [
  { id: 'month', label: 'Is Mahina' },
  { id: 'today', label: 'Aaj' },
  { id: 'yesterday', label: 'Kal' },
  { id: 'week', label: 'Is Hafta' },
  { id: 'last7', label: '7 Din' },
  { id: 'last30', label: '30 Din' },
  { id: 'year', label: 'Is Saal' },
  { id: 'custom', label: 'Custom' },
]

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** Turns a preset (or custom from/to) into an inclusive YYYY-MM-DD range plus a readable label. */
export function resolveRange(range: DateRange, month: string, now = new Date()): { from: string; to: string; label: string } {
  const today = localDate(now)
  switch (range.preset) {
    case 'today': return { from: today, to: today, label: `Aaj · ${formatDate(today)}` }
    case 'yesterday': { const d = localDate(addDays(now, -1)); return { from: d, to: d, label: `Kal · ${formatDate(d)}` } }
    case 'week': {
      const offset = (now.getDay() + 6) % 7 // Monday = start of week
      const from = localDate(addDays(now, -offset))
      return { from, to: today, label: `${formatDate(from)} – ${formatDate(today)}` }
    }
    case 'last7': { const from = localDate(addDays(now, -6)); return { from, to: today, label: `${formatDate(from)} – ${formatDate(today)}` } }
    case 'last30': { const from = localDate(addDays(now, -29)); return { from, to: today, label: `${formatDate(from)} – ${formatDate(today)}` } }
    case 'year': { const y = now.getFullYear(); return { from: `${y}-01-01`, to: `${y}-12-31`, label: `Saal ${y}` } }
    case 'custom': {
      let from = range.from || '0000-01-01'
      let to = range.to || '9999-12-31'
      if (from > to) [from, to] = [to, from]
      const label = range.from || range.to
        ? `${range.from ? formatDate(range.from) : 'Shuru'} – ${range.to ? formatDate(range.to) : 'Aaj tak'}`
        : 'Saari trips'
      return { from, to, label }
    }
    default: return { from: `${month}-01`, to: `${month}-31`, label: formatMonthLabel(month) }
  }
}

export const inRange = (date: string, range: { from: string; to: string }) => date >= range.from && date <= range.to

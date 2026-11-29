import type { MonthlyTotals, Trip, Truck } from './types'

export const blankToZero = (value: string | number | undefined): number => {
  if (value === '' || value === undefined || value === null) return 0
  const number = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(number) ? number : 0
}

export const tripExpenses = (trip: Trip): number =>
  trip.diesel + trip.toll + trip.food + trip.challan +
  trip.commission + trip.repair + trip.other + trip.loss

export const tripProfit = (trip: Trip): number => trip.fare - tripExpenses(trip)

export const monthKey = (date: string): string => date.slice(0, 7)

export const filterTripsByMonth = (trips: Trip[], month: string): Trip[] =>
  trips.filter((trip) => monthKey(trip.date) === month)

export const calculateMonthly = (
  truck: Truck,
  trips: Trip[],
  month: string,
): MonthlyTotals => {
  const monthlyTrips = filterTripsByMonth(trips, month)
  const totals: MonthlyTotals = {
    fare: 0,
    diesel: 0,
    toll: 0,
    food: 0,
    challan: 0,
    commission: 0,
    repair: 0,
    other: 0,
    loss: 0,
    tripExpenses: 0,
    tripProfit: 0,
    salary: truck.monthlySalary,
    netProfit: 0,
    tripCount: monthlyTrips.length,
  }
  for (const trip of monthlyTrips) {
    totals.fare += trip.fare
    totals.diesel += trip.diesel
    totals.toll += trip.toll
    totals.food += trip.food
    totals.challan += trip.challan
    totals.commission += trip.commission
    totals.repair += trip.repair
    totals.other += trip.other
    totals.loss += trip.loss
  }
  totals.tripExpenses =
    totals.diesel + totals.toll + totals.food + totals.challan +
    totals.commission + totals.repair + totals.other + totals.loss
  totals.tripProfit = totals.fare - totals.tripExpenses
  totals.netProfit = totals.tripProfit - totals.salary
  return totals
}

export const formatPkr = (amount: number): string =>
  `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount)}`

const pad = (value: number) => String(value).padStart(2, '0')

/** Local (device timezone) date as YYYY-MM-DD — avoids the UTC shift of toISOString(). */
export const localDate = (date = new Date()): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

/** Local (device timezone) month as YYYY-MM. */
export const localMonth = (date = new Date()): string => localDate(date).slice(0, 7)

/** Parses a money input string; blank/invalid/negative values become 0. */
export const parseAmount = (value: string): number => Math.max(0, blankToZero(value.trim()))

export const formatMonthLabel = (month: string): string => {
  if (!/^\d{4}-\d{2}$/.test(month)) return month
  const [year, monthIndex] = month.split('-').map(Number)
  return new Intl.DateTimeFormat('en-PK', { month: 'long', year: 'numeric' }).format(new Date(year, monthIndex - 1, 1))
}

export const formatDate = (date: string): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(year, month - 1, day))
}

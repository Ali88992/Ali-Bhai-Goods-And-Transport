import type { Truck } from './types'

/** Matches a truck by name or number; spaces and dashes in numbers are ignored ("les4821" finds "LES-4821"). */
export function matchTruck(truck: Truck, query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const compact = (value: string) => value.toLowerCase().replace(/[\s-]/g, '')
  return truck.name.toLowerCase().includes(q) || compact(truck.number).includes(compact(q))
}

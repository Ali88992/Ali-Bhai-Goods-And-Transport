import { describe, expect, it } from 'vitest'
import { blankToZero, calculateMonthly, tripExpenses, tripProfit } from './calculations'
import type { Trip, Truck } from './types'

const truck: Truck = {
  id: 'truck-1',
  name: 'Truck 1',
  number: 'ABC-123',
  monthlySalary: 25000,
  createdAt: '2026-01-01',
}

const trip: Trip = {
  id: 'trip-1',
  truckId: 'truck-1',
  date: '2026-01-10',
  from: 'Lahore',
  to: 'Karachi',
  fare: 100000,
  diesel: 30000,
  toll: 3000,
  food: 1000,
  challan: 0,
  commission: 2000,
  repair: 0,
  other: 0,
  loss: 0,
  notes: '',
  createdAt: '2026-01-10',
}

describe('truck calculations', () => {
  it('calculates the required trip and monthly values', () => {
    expect(tripExpenses(trip)).toBe(36000)
    expect(tripProfit(trip)).toBe(64000)
    expect(calculateMonthly(truck, [trip], '2026-01').netProfit).toBe(39000)
  })

  it('deducts the salary once for multiple trips', () => {
    const secondTrip = { ...trip, id: 'trip-2', fare: 50000, diesel: 10000 }
    const totals = calculateMonthly(truck, [trip, secondTrip], '2026-01')
    expect(totals.tripCount).toBe(2)
    expect(totals.netProfit).toBe(73000)
  })

  it('keeps trucks separate', () => {
    const secondTruck = { ...truck, id: 'truck-2', name: 'Truck 2', monthlySalary: 20000 }
    const firstTotals = calculateMonthly(truck, [trip], '2026-01')
    const secondTotals = calculateMonthly(secondTruck, [], '2026-01')
    expect(firstTotals.netProfit).toBe(39000)
    expect(secondTotals.netProfit).toBe(-20000)
  })

  it('treats blank money fields as zero', () => {
    expect(blankToZero('')).toBe(0)
    expect(blankToZero(undefined)).toBe(0)
    expect(blankToZero('500')).toBe(500)
  })
})

import { describe, expect, it } from 'vitest'
import { matchTruck } from './truckMatch'

const truck = { id: 't1', name: 'Hino 500', number: 'LES-4821', monthlySalary: 0, createdAt: '' }

describe('matchTruck', () => {
  it('matches name, number and number without dash', () => {
    expect(matchTruck(truck, '')).toBe(true)
    expect(matchTruck(truck, 'hino')).toBe(true)
    expect(matchTruck(truck, 'LES-48')).toBe(true)
    expect(matchTruck(truck, 'les 4821')).toBe(true)
    expect(matchTruck(truck, 'isuzu')).toBe(false)
  })
})

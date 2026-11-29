import { describe, expect, it } from 'vitest'
import { inRange, resolveRange } from './dateRange'

const now = new Date(2026, 10, 26, 10, 0) // Thu 26 Nov 2026

describe('date range presets', () => {
  it('resolves month, today and yesterday', () => {
    expect(resolveRange({ preset: 'month', from: '', to: '' }, '2026-02', now)).toMatchObject({ from: '2026-02-01', to: '2026-02-31' })
    expect(resolveRange({ preset: 'today', from: '', to: '' }, '2026-11', now)).toMatchObject({ from: '2026-11-26', to: '2026-11-26' })
    expect(resolveRange({ preset: 'yesterday', from: '', to: '' }, '2026-11', now)).toMatchObject({ from: '2026-11-25', to: '2026-11-25' })
  })

  it('starts the week on Monday and handles rolling windows', () => {
    expect(resolveRange({ preset: 'week', from: '', to: '' }, '2026-11', now).from).toBe('2026-11-23')
    expect(resolveRange({ preset: 'last7', from: '', to: '' }, '2026-11', now).from).toBe('2026-11-20')
    expect(resolveRange({ preset: 'last30', from: '', to: '' }, '2026-11', now).from).toBe('2026-10-28')
  })

  it('swaps a reversed custom range and leaves open ends unbounded', () => {
    const r = resolveRange({ preset: 'custom', from: '2026-05-10', to: '2026-05-01' }, '2026-11', now)
    expect(r).toMatchObject({ from: '2026-05-01', to: '2026-05-10' })
    expect(inRange('2026-05-05', r)).toBe(true)
    expect(inRange('2026-05-11', r)).toBe(false)
    expect(inRange('1999-01-01', resolveRange({ preset: 'custom', from: '', to: '' }, '2026-11', now))).toBe(true)
  })
})

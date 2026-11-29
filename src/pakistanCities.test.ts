import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { loadPakistanLocations, pakistanCities, searchPakistanCities } from './pakistanCities'

describe('Pakistan city search', () => {
  it('finds partial city names without case sensitivity', () => {
    expect(searchPakistanCities('veh').some((city) => city.name === 'Vehari')).toBe(true)
    expect(searchPakistanCities('LAHORE')[0].name).toBe('Lahore')
  })

  it('supports Urdu city names', () => {
    expect(searchPakistanCities('کراچی').some((city) => city.name === 'Karachi')).toBe(true)
  })

  it('contains examples from every province and territory', () => {
    for (const name of ['Vehari', 'Karachi', 'Peshawar', 'Quetta', 'Islamabad', 'Gilgit', 'Muzaffarabad']) {
      expect(pakistanCities.some((city) => city.name === name)).toBe(true)
    }
  })

  it('does not return duplicate city names', () => {
    const names = pakistanCities.map((city) => city.name.toLocaleLowerCase())
    expect(new Set(names).size).toBe(names.length)
  })

  it('loads the offline gazetteer and finds transport towns', async () => {
    const geonames = readFileSync('public/pakistan-locations.json', 'utf8')
    const supplement = readFileSync('public/pakistan-transport-locations.json', 'utf8')
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input)
      return {
        ok: true,
        json: async () => JSON.parse(url.includes('transport') ? supplement : geonames),
      } as Response
    }) as typeof fetch
    await loadPakistanLocations()
    for (const name of ['Gaggoo Mandi', 'Luddan', 'Hala', 'Pabbi', 'Kuchlak', 'Danyor', 'Athmuqam']) {
      expect(searchPakistanCities(name, 20).some((city) => city.name === name)).toBe(true)
    }
  })
})

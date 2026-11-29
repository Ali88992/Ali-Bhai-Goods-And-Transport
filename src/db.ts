import { openDB, type DBSchema } from 'idb'
import type { Trip, Truck } from './types'

interface TruckHisabDB extends DBSchema {
  trucks: { key: string; value: Truck }
  trips: { key: string; value: Trip }
}

const dbPromise = openDB<TruckHisabDB>('truck-hisab-db', 1, {
  upgrade(db) {
    db.createObjectStore('trucks', { keyPath: 'id' })
    db.createObjectStore('trips', { keyPath: 'id' })
  },
})

export const getTrucks = async () => {
  return (await dbPromise).getAll('trucks')
}

export const putTruck = async (truck: Truck) => {
  await (await dbPromise).put('trucks', truck)
}

export const deleteTruck = async (truckId: string) => {
  const db = await dbPromise
  const tx = db.transaction(['trucks', 'trips'], 'readwrite')
  const tripStore = tx.objectStore('trips')
  const trips = await tripStore.getAll()
  await Promise.all([
    tx.objectStore('trucks').delete(truckId),
    ...trips.filter((trip) => trip.truckId === truckId).map((trip) => tripStore.delete(trip.id)),
  ])
  await tx.done
}

export const getTrips = async () => {
  return (await dbPromise).getAll('trips')
}

export const putTrip = async (trip: Trip) => {
  await (await dbPromise).put('trips', trip)
}

export const deleteTrip = async (tripId: string) => {
  await (await dbPromise).delete('trips', tripId)
}

export const exportDatabase = async () => ({
  app: 'Truck Hisab',
  version: 1,
  exportedAt: new Date().toISOString(),
  trucks: await getTrucks(),
  trips: await getTrips(),
})

const toAmount = (value: unknown): number => {
  const number = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(number) ? number : 0
}

const toText = (value: unknown): string => (value === undefined || value === null ? '' : String(value))

export const normalizeTruck = (raw: Record<string, unknown>): Truck => ({
  id: toText(raw.id),
  name: toText(raw.name).trim(),
  number: toText(raw.number).trim(),
  monthlySalary: toAmount(raw.monthlySalary),
  createdAt: toText(raw.createdAt) || new Date().toISOString(),
})

export const normalizeTrip = (raw: Record<string, unknown>): Trip => ({
  id: toText(raw.id),
  truckId: toText(raw.truckId),
  date: toText(raw.date).slice(0, 10),
  from: toText(raw.from),
  to: toText(raw.to),
  fare: toAmount(raw.fare),
  diesel: toAmount(raw.diesel),
  toll: toAmount(raw.toll),
  food: toAmount(raw.food),
  challan: toAmount(raw.challan),
  commission: toAmount(raw.commission),
  repair: toAmount(raw.repair),
  other: toAmount(raw.other),
  loss: toAmount(raw.loss),
  notes: toText(raw.notes),
  createdAt: toText(raw.createdAt) || new Date().toISOString(),
})

export const importDatabase = async (data: unknown) => {
  if (!data || typeof data !== 'object') throw new Error('Invalid backup file')
  const backup = data as { app?: unknown; trucks?: unknown; trips?: unknown }
  if (backup.app !== 'Truck Hisab' || !Array.isArray(backup.trucks) || !Array.isArray(backup.trips)) {
    throw new Error('This is not a valid Truck Hisab backup')
  }
  const trucks = (backup.trucks as Record<string, unknown>[]).map((item) => {
    if (!item || typeof item !== 'object') throw new Error('Backup contains an invalid truck')
    const truck = normalizeTruck(item)
    if (!truck.id || !truck.name) throw new Error('Backup contains an invalid truck')
    return truck
  })
  const truckIds = new Set(trucks.map((truck) => truck.id))
  const trips = (backup.trips as Record<string, unknown>[]).map((item) => {
    if (!item || typeof item !== 'object') throw new Error('Backup contains an invalid trip')
    const trip = normalizeTrip(item)
    if (!trip.id || !trip.truckId || !/^\d{4}-\d{2}-\d{2}$/.test(trip.date)) throw new Error('Backup contains an invalid trip')
    return trip
  }).filter((trip) => truckIds.has(trip.truckId))

  const db = await dbPromise
  const tx = db.transaction(['trucks', 'trips'], 'readwrite')
  await Promise.all([
    tx.objectStore('trucks').clear(),
    tx.objectStore('trips').clear(),
  ])
  await Promise.all(trucks.map((truck) => tx.objectStore('trucks').put(truck)))
  await Promise.all(trips.map((trip) => tx.objectStore('trips').put(trip)))
  await tx.done
}

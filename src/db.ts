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
  await db.delete('trucks', truckId)
  const trips = await db.getAll('trips')
  await Promise.all(trips.filter((trip) => trip.truckId === truckId).map((trip) => db.delete('trips', trip.id)))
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

export const importDatabase = async (data: unknown) => {
  if (!data || typeof data !== 'object') throw new Error('Invalid backup file')
  const backup = data as { app?: unknown; trucks?: unknown; trips?: unknown }
  if (backup.app !== 'Truck Hisab' || !Array.isArray(backup.trucks) || !Array.isArray(backup.trips)) {
    throw new Error('This is not a valid Truck Hisab backup')
  }
  const trucks = backup.trucks as Truck[]
  const trips = backup.trips as Trip[]
  for (const truck of trucks) {
    if (!truck.id || !truck.name || typeof truck.monthlySalary !== 'number') {
      throw new Error('Backup contains an invalid truck')
    }
  }
  for (const trip of trips) {
    if (!trip.id || !trip.truckId || !trip.date) throw new Error('Backup contains an invalid trip')
  }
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

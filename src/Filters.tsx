import { useLayoutEffect, useRef, useState } from 'react'
import { CalendarRange, Layers, Search, Truck as TruckIcon, X } from 'lucide-react'
import type { Trip, Truck } from './types'
import { datePresets, type DateRange } from './dateRange'
import { matchTruck } from './truckMatch'

/** Horizontally scrolling chips with a sliding highlight that follows the active option. */
function SlidingChips<T extends string>({ options, value, onChange, label }: {
  options: { id: T; label: string; sub?: string; count?: number; icon?: React.ReactNode }[]
  value: T; onChange: (value: T) => void; label: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    const active = track?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    if (!track || !active) { setPill(null); return }
    const update = () => setPill({ left: active.offsetLeft, width: active.offsetWidth })
    update()
    const scroller = track.parentElement
    if (scroller && (active.offsetLeft < scroller.scrollLeft || active.offsetLeft + active.offsetWidth > scroller.scrollLeft + scroller.clientWidth)) {
      scroller.scrollTo({ left: active.offsetLeft - 16, behavior: 'smooth' })
    }
    const observer = new ResizeObserver(update)
    observer.observe(track)
    return () => observer.disconnect()
  }, [value, options.length])

  return (
    <div className="chips-scroll" role="group" aria-label={label}>
      <div className="chips-track" ref={trackRef}>
        {pill && <span className="chip-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} aria-hidden />}
        {options.map((option) => (
          <button key={option.id} type="button" className="chip" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>
            {option.icon}{option.sub ? <span className="chip-text"><b>{option.label}</b><small>{option.sub}</small></span> : option.label}{option.count !== undefined && <span className="chip-count">{option.count}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Search box for truck name or number. */
export function TruckSearch({ value, onChange, count, total }: { value: string; onChange: (value: string) => void; count?: number; total?: number }) {
  return (
    <label className="search-box truck-search">
      <Search size={18} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Truck name ya number" aria-label="Truck name ya number search" />
      {value && count !== undefined && <span className="search-count">{count}/{total}</span>}
      {value && <button type="button" className="search-clear" onClick={() => onChange('')} aria-label="Clear search"><X size={15} /></button>}
    </label>
  )
}

/** Truck search + chips. Only trucks matching the search are shown as chips. */
export function TruckFilter({ trucks, trips, value, onChange, query, onQuery }: {
  trucks: Truck[]; trips?: Trip[]; value: string; onChange: (id: string) => void; query: string; onQuery: (value: string) => void
}) {
  const matching = trucks.filter((truck) => matchTruck(truck, query))
  return (
    <div className="truck-filter">
      {trucks.length > 1 && <TruckSearch value={query} onChange={onQuery} count={matching.length} total={trucks.length} />}
      <TruckChips trucks={matching} trips={trips} value={matching.some((truck) => truck.id === value) ? value : 'all'} onChange={onChange} allLabel={query.trim() ? 'Sab Matching' : 'All Trucks'} />
    </div>
  )
}

export function TruckChips({ trucks, trips, value, onChange, allLabel = 'All Trucks' }: { trucks: Truck[]; trips?: Trip[]; value: string; onChange: (id: string) => void; allLabel?: string }) {
  const counts = new Map<string, number>()
  for (const trip of trips ?? []) counts.set(trip.truckId, (counts.get(trip.truckId) ?? 0) + 1)
  const total = trips ? trucks.reduce((sum, truck) => sum + (counts.get(truck.id) ?? 0), 0) : undefined
  return (
    <SlidingChips
      label="Truck filter" value={value} onChange={onChange}
      options={[
        { id: 'all', label: allLabel, count: total, icon: <Layers size={15} /> },
        ...trucks.map((truck) => ({ id: truck.id, label: truck.name, sub: truck.number, count: trips ? counts.get(truck.id) ?? 0 : undefined, icon: <TruckIcon size={15} /> })),
      ]}
    />
  )
}

export function DateRangeFilter({ range, onChange, label }: { range: DateRange; onChange: (range: DateRange) => void; label: string }) {
  return (
    <div className="date-filter">
      <div className="date-filter-head"><CalendarRange size={16} /><span>{label}</span></div>
      <SlidingChips label="Date filter" value={range.preset} onChange={(preset) => onChange({ ...range, preset })} options={datePresets} />
      {range.preset === 'custom' && (
        <div className="date-custom">
          <label>Se (From)<input type="date" value={range.from} max={range.to || undefined} onChange={(e) => onChange({ ...range, from: e.target.value })} /></label>
          <label>Tak (To)<input type="date" value={range.to} min={range.from || undefined} onChange={(e) => onChange({ ...range, to: e.target.value })} /></label>
        </div>
      )}
    </div>
  )
}

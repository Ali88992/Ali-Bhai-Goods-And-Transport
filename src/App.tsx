import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  BarChart3, Bike, Box, CalendarDays, Download, FileSpreadsheet,
  Home, Plus, ReceiptText, Settings, Trash2, Truck as TruckIcon,
  Upload, WalletCards, Search, Pencil, ArrowLeft, X
} from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import './App.css'
import { calculateMonthly, blankToZero, formatPkr, tripExpenses, tripProfit } from './calculations'
import { deleteTrip, deleteTruck, exportDatabase, getTrips, getTrucks, importDatabase, putTrip, putTruck } from './db'
import type { Trip, Truck } from './types'
import CityAutocomplete from './CityAutocomplete'

type Page = 'dashboard' | 'trucks' | 'truck' | 'add-truck' | 'add-trip' | 'history' | 'ledger' | 'reports' | 'settings' | 'backup'

const today = () => new Date().toISOString().slice(0, 10)
const currentMonth = () => new Date().toISOString().slice(0, 7)
const uid = () => crypto.randomUUID()

const moneyFields = ['fare', 'diesel', 'toll', 'food', 'challan', 'commission', 'repair', 'other', 'loss'] as const
type TripMoneyKey = typeof moneyFields[number]

const emptyTrip = (): Omit<Trip, 'id' | 'createdAt'> => ({
  truckId: '', date: today(), from: '', to: '', fare: 0, diesel: 0, toll: 0,
  food: 0, challan: 0, commission: 0, repair: 0, other: 0, loss: 0, notes: '',
})

function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [trips, setTrips] = useState<Trip[]>([])
  const [selectedTruckId, setSelectedTruckId] = useState('')
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)
  const [month, setMonth] = useState(currentMonth())
  const [search, setSearch] = useState('')
  const [truckFilter, setTruckFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [sortNewest, setSortNewest] = useState(true)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState('')

  const refresh = async () => {
    const [nextTrucks, nextTrips] = await Promise.all([getTrucks(), getTrips()])
    setTrucks(nextTrucks.sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
    setTrips(nextTrips)
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const navigate = (next: Page, truckId?: string) => {
    if (truckId) setSelectedTruckId(truckId)
    setPage(next)
  }

  const selectedTruck = trucks.find((truck) => truck.id === selectedTruckId)
  const dashboard = useMemo(() => {
    let income = 0
    let expenses = 0
    let salaries = 0
    let profit = 0
    const monthTrips = trips.filter((trip) => trip.date.startsWith(month))
    for (const truck of trucks) {
      const totals = calculateMonthly(truck, trips, month)
      income += totals.fare
      expenses += totals.tripExpenses
      salaries += totals.salary
      profit += totals.netProfit
    }
    return { income, expenses, salaries, profit, trips: monthTrips.length }
  }, [trucks, trips, month])

  if (loading) return <div className="loading">Truck Hisab load ho raha hai...</div>

  const navItems: { id: Page; label: string; icon: typeof Home }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'trucks', label: 'All Trucks', icon: TruckIcon },
    { id: 'add-truck', label: 'Add Truck', icon: Plus },
    { id: 'add-trip', label: 'Add Trip', icon: ReceiptText },
    { id: 'history', label: 'Trip History', icon: Search },
    { id: 'ledger', label: 'Ledger', icon: WalletCards },
    { id: 'reports', label: 'Monthly Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'backup', label: 'Backup & Restore', icon: Box },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo-mark"><TruckIcon size={28} /></div>
          <div><strong>Truck Hisab</strong><small>ALI BHAI GOODS &amp; TRANSPORT</small></div>
        </div>
        <nav>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => navigate(id)}>
              <Icon size={20} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="urdu-brand">علی بھائی گڈز اینڈ ٹرانسپورٹ</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => document.querySelector('.sidebar')?.classList.toggle('open')}><Box size={22} /></button>
          <div>
            <strong>Truck Hisab</strong>
            <span className="urdu">ٹرکوں کا روزانہ حساب اور ماہانہ رپورٹ</span>
          </div>
          <div className="month-control"><CalendarDays size={17} /><input type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
        </header>

        <div className="content">
          {page === 'dashboard' && (
            <Dashboard
              trucks={trucks} trips={trips} month={month}
              summary={dashboard}
              onAddTruck={() => navigate('add-truck')}
              onAddTrip={() => navigate('add-trip')}
              onTruck={(id) => navigate('truck', id)}
            />
          )}
          {page === 'trucks' && <TruckList trucks={trucks} trips={trips} month={month} onTruck={(id) => navigate('truck', id)} onAdd={() => navigate('add-truck')} />}
          {page === 'truck' && selectedTruck && (
            <TruckAccount
              truck={selectedTruck} trips={trips} month={month}
              onBack={() => navigate('trucks')} onEdit={() => navigate('settings', selectedTruck.id)}
              onAddTrip={() => navigate('add-trip')}
              onDelete={() => void handleDeleteTruck(selectedTruck)}
            />
          )}
          {page === 'add-truck' && (
            <AddTruck onSave={async (truck) => {
              await putTruck(truck); await refresh(); setToast('Truck save ho gaya'); navigate('trucks')
            }} />
          )}
          {page === 'add-trip' && (
            <TripForm
              trucks={trucks} trip={editingTrip} onCancel={() => { setEditingTrip(null); navigate('history') }}
              onSave={async (trip) => {
                await putTrip(trip); await refresh(); setEditingTrip(null)
                setToast(editingTrip ? 'Trip update ho gayi' : 'Trip save ho gayi'); navigate('history')
              }}
            />
          )}
          {page === 'history' && (
            <TripHistory
              trucks={trucks} trips={trips} search={search} setSearch={setSearch}
              truckFilter={truckFilter} setTruckFilter={setTruckFilter}
              dateFilter={dateFilter} setDateFilter={setDateFilter}
              month={month} sortNewest={sortNewest} setSortNewest={setSortNewest}
              onEdit={(trip) => { setEditingTrip(trip); navigate('add-trip') }}
              onDelete={(trip) => void handleDeleteTrip(trip)}
              onAdd={() => { setEditingTrip(null); navigate('add-trip') }}
            />
          )}
          {page === 'ledger' && <Ledger trucks={trucks} trips={trips} month={month} truckFilter={truckFilter} setTruckFilter={setTruckFilter} />}
          {page === 'reports' && <Reports trucks={trucks} trips={trips} month={month} />}
          {page === 'settings' && <SettingsPage trucks={trucks} trips={trips} selectedTruckId={selectedTruckId} setSelectedTruckId={setSelectedTruckId} onUpdate={async (truck) => { await putTruck(truck); await refresh(); setToast('Settings update ho gayi') }} onDelete={() => { if (selectedTruck) void handleDeleteTruck(selectedTruck) }} />}
          {page === 'backup' && <Backup onRestored={async () => { await refresh(); setToast('Backup restore ho gaya') }} />}
        </div>
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )

  async function handleDeleteTrip(trip: Trip) {
    if (!window.confirm('Kya aap is trip ko delete karna chahte hain?')) return
    await deleteTrip(trip.id); await refresh(); setToast('Trip delete ho gayi')
  }

  async function handleDeleteTruck(truck: Truck) {
    if (!window.confirm(`"${truck.name}" aur iske tamam trips delete karne hain?`)) return
    await deleteTruck(truck.id); await refresh(); setSelectedTruckId(''); setToast('Truck delete ho gaya'); navigate('trucks')
  }
}

function Dashboard({ trucks, trips, month, summary, onAddTruck, onAddTrip, onTruck }: {
  trucks: Truck[]; trips: Trip[]; month: string; summary: { income: number; expenses: number; salaries: number; profit: number; trips: number }
  onAddTruck: () => void; onAddTrip: () => void; onTruck: (id: string) => void
}) {
  return (
    <>
      <div className="page-heading"><div><h1>Dashboard</h1><p className="urdu">تمام ٹرکوں کا ماہانہ خلاصہ</p></div><div className="heading-actions"><button className="btn secondary" onClick={onAddTruck}><Plus size={18} /> Add Truck</button><button className="btn primary" onClick={onAddTrip}><Plus size={18} /> Add Trip</button></div></div>
      <div className="stats-grid">
        <Stat label="Total Trucks" value={String(trucks.length)} icon={<TruckIcon />} tone="green" />
        <Stat label="Monthly Income" value={formatPkr(summary.income)} icon={<WalletCards />} tone="blue" />
        <Stat label="Monthly Expenses" value={formatPkr(summary.expenses)} icon={<ReceiptText />} tone="orange" />
        <Stat label="Driver Salaries" value={formatPkr(summary.salaries)} icon={<Bike />} tone="purple" />
        <Stat label="Net Profit" value={formatPkr(summary.profit)} icon={<BarChart3 />} tone="green" />
        <Stat label="Monthly Trips" value={String(summary.trips)} icon={<CalendarDays />} tone="slate" />
      </div>
      <div className="section-head"><h2>Truck Accounts</h2></div>
      {trucks.length === 0 ? (
        <div className="empty"><TruckIcon size={44} /><h3>Abhi koi truck nahi hai</h3><p>Sab se pehle apna truck add karein.</p><button className="btn primary" onClick={onAddTruck}><Plus size={18} /> Add Truck</button></div>
      ) : (
        <div className="truck-grid">
          {trucks.map((truck) => {
            const totals = calculateMonthly(truck, trips, month)
            return (
              <button className="truck-card" key={truck.id} onClick={() => onTruck(truck.id)}>
                <div className="truck-card-head"><div className="truck-avatar"><TruckIcon /></div><div><strong>{truck.name}</strong><span>{truck.number}</span></div></div>
                <div className="truck-metrics"><div><span>Income</span><b>{formatPkr(totals.fare)}</b></div><div><span>Expenses</span><b>{formatPkr(totals.tripExpenses)}</b></div><div><span>Salary</span><b>{formatPkr(totals.salary)}</b></div><div><span>Net Profit</span><b className={totals.netProfit >= 0 ? 'positive' : 'negative'}>{formatPkr(totals.netProfit)}</b></div></div>
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}

function Stat({ label, value, icon, tone }: { label: string; value: string; icon: ReactNode; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>
}

function AddTruck({ onSave }: { onSave: (truck: Truck) => Promise<void> }) {
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [salary, setSalary] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !number.trim()) return
    void onSave({ id: uid(), name: name.trim(), number: number.trim(), monthlySalary: blankToZero(salary), createdAt: new Date().toISOString() })
  }
  return <><div className="page-heading"><div><h1>Add Truck</h1><p>Naya truck aur monthly salary add karein</p></div></div><form className="card form-card" onSubmit={submit}>
    <label>Truck Name<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Truck 1" /></label>
    <label>Truck Number<input required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="ABC-123" /></label>
    <label>Fixed Monthly Driver Salary<input type="number" min="0" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="Enter salary" /></label>
    <button className="btn primary" type="submit"><Plus size={18} /> Save Truck</button>
  </form></>
}

function TruckList({ trucks, trips, month, onTruck, onAdd }: { trucks: Truck[]; trips: Trip[]; month: string; onTruck: (id: string) => void; onAdd: () => void }) {
  return <><div className="page-heading"><div><h1>All Trucks</h1><p>Combined truck accounts</p></div><button className="btn primary" onClick={onAdd}><Plus size={18} /> Add Truck</button></div>
    <div className="truck-grid">{trucks.map((truck) => {
      const totals = calculateMonthly(truck, trips, month)
      return <button className="truck-card" key={truck.id} onClick={() => onTruck(truck.id)}><div className="truck-card-head"><div className="truck-avatar"><TruckIcon /></div><div><strong>{truck.name}</strong><span>{truck.number}</span></div></div><div className="truck-metrics"><div><span>Trips</span><b>{totals.tripCount}</b></div><div><span>Fare</span><b>{formatPkr(totals.fare)}</b></div><div><span>Profit</span><b>{formatPkr(totals.netProfit)}</b></div></div></button>
    })}</div></>
}

function TruckAccount({ truck, trips, month, onBack, onEdit, onAddTrip, onDelete }: { truck: Truck; trips: Trip[]; month: string; onBack: () => void; onEdit: () => void; onAddTrip: () => void; onDelete: () => void }) {
  const totals = calculateMonthly(truck, trips, month)
  const truckTrips = trips.filter((trip) => trip.truckId === truck.id && trip.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date))
  return <><button className="back-btn" onClick={onBack}><ArrowLeft size={18} /> Back</button><div className="page-heading"><div><h1>{truck.name}</h1><p>{truck.number}</p></div><div className="heading-actions"><button className="btn secondary" onClick={onEdit}>Edit</button><button className="btn danger" onClick={onDelete}><Trash2 size={18} /> Delete</button><button className="btn primary" onClick={onAddTrip}><Plus size={18} /> Add Trip</button></div></div>
    <div className="stats-grid"><Stat label="Fare" value={formatPkr(totals.fare)} icon={<WalletCards />} tone="blue" /><Stat label="Trip Expenses" value={formatPkr(totals.tripExpenses)} icon={<ReceiptText />} tone="orange" /><Stat label="Salary" value={formatPkr(totals.salary)} icon={<Bike />} tone="purple" /><Stat label="Net Profit" value={formatPkr(totals.netProfit)} icon={<BarChart3 />} tone="green" /></div>
    <div className="card table-card"><h2>Monthly Trips</h2><TripTable trips={truckTrips} trucks={[truck]} /></div></>
}

function TripForm({ trucks, trip, onSave, onCancel }: { trucks: Truck[]; trip: Trip | null; onSave: (trip: Trip) => Promise<void>; onCancel: () => void }) {
  const [draft, setDraft] = useState<Omit<Trip, 'id' | 'createdAt'>>(trip ? { truckId: trip.truckId, date: trip.date, from: trip.from, to: trip.to, fare: trip.fare, diesel: trip.diesel, toll: trip.toll, food: trip.food, challan: trip.challan, commission: trip.commission, repair: trip.repair, other: trip.other, loss: trip.loss, notes: trip.notes } : { ...emptyTrip(), truckId: trucks[0]?.id ?? '' })
  const [blankMoney, setBlankMoney] = useState<Record<TripMoneyKey, boolean>>(() => {
    if (!trip) return { fare: true, diesel: true, toll: true, food: true, challan: true, commission: true, repair: true, other: true, loss: true }
    return { fare: false, diesel: false, toll: false, food: false, challan: false, commission: false, repair: false, other: false, loss: false }
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.truckId || !draft.date || !draft.from.trim() || !draft.to.trim()) return
    void onSave({ ...draft, id: trip?.id ?? uid(), createdAt: trip?.createdAt ?? new Date().toISOString() })
  }
  const preview: Trip = { ...draft, id: '', createdAt: '' }
  return <><div className="page-heading"><div><h1>{trip ? 'Edit Trip' : 'Add Trip'}</h1><p>Daily trip aur expense details</p></div></div>
    {trucks.length === 0 ? <div className="empty"><TruckIcon size={44} /><h3>Pehle truck add karein</h3><button className="btn primary" onClick={onCancel}>Back</button></div> :
    <form className="card trip-form" onSubmit={submit}>
      <div className="form-grid">
        <label>Date<input type="date" required value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
        <label>Truck<select required value={draft.truckId} onChange={(e) => setDraft({ ...draft, truckId: e.target.value })}><option value="">Select truck</option>{trucks.map((truck) => <option key={truck.id} value={truck.id}>{truck.name} - {truck.number}</option>)}</select></label>
        <CityAutocomplete label="Kahan se / From City" required value={draft.from} onChange={(value) => setDraft({ ...draft, from: value })} />
        <CityAutocomplete label="Kahan tak / To City" required value={draft.to} onChange={(value) => setDraft({ ...draft, to: value })} />
      </div>
      <h3>Income &amp; Expenses</h3>
      <div className="form-grid">
        {moneyFields.map((field) => (
          <label key={field}>{fieldLabels[field]}<input type="number" min="0" step="1" value={blankMoney[field] ? '' : String(draft[field])} placeholder="" onChange={(e) => { setBlankMoney({ ...blankMoney, [field]: false }); setDraft({ ...draft, [field]: blankToZero(e.target.value) }) }} /></label>
        ))}
      </div>
      <label>Notes<textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} rows={3} /></label>
      <div className="trip-preview"><div><span>Trip Expenses</span><strong>{formatPkr(tripExpenses(preview))}</strong></div><div><span>Trip Profit</span><strong>{formatPkr(tripProfit(preview))}</strong></div></div>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={onCancel}><X size={18} /> Cancel</button><button type="submit" className="btn primary"><ReceiptText size={18} /> {trip ? 'Update Trip' : 'Save Trip'}</button></div>
    </form>}</>
}

const fieldLabels: Record<TripMoneyKey, string> = { fare: 'Fare / Income', diesel: 'Diesel / Fuel', toll: 'Toll Tax', food: 'Driver Food', challan: 'Challan', commission: 'Broker Commission', repair: 'Repair / Maintenance', other: 'Other Expenses', loss: 'Loss' }

function TripHistory({ trucks, trips, search, setSearch, truckFilter, setTruckFilter, dateFilter, setDateFilter, month, sortNewest, setSortNewest, onEdit, onDelete, onAdd }: {
  trucks: Truck[]; trips: Trip[]; search: string; setSearch: (value: string) => void; truckFilter: string; setTruckFilter: (value: string) => void
  dateFilter: string; setDateFilter: (value: string) => void; month: string; sortNewest: boolean; setSortNewest: (value: boolean) => void
  onEdit: (trip: Trip) => void; onDelete: (trip: Trip) => void; onAdd: () => void
}) {
  const filtered = trips.filter((trip) => {
    const truck = trucks.find((item) => item.id === trip.truckId)
    const text = `${trip.from} ${trip.to} ${truck?.name ?? ''} ${truck?.number ?? ''}`.toLowerCase()
    return (!search || text.includes(search.toLowerCase())) &&
      (truckFilter === 'all' || trip.truckId === truckFilter) &&
      (!dateFilter || trip.date === dateFilter) &&
      (!month || trip.date.startsWith(month)) &&
      true
  }).sort((a, b) => sortNewest ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))
  return <><div className="page-heading"><div><h1>Trip History</h1><p>{filtered.length} trips</p></div><button className="btn primary" onClick={onAdd}><Plus size={18} /> Add Trip</button></div>
    <div className="filters"><label className="search-box"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search route or truck" /></label><select value={truckFilter} onChange={(e) => setTruckFilter(e.target.value)}><option value="all">All Trucks</option>{trucks.map((truck) => <option key={truck.id} value={truck.id}>{truck.name}</option>)}</select><input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} /><button className="btn secondary" onClick={() => setSortNewest(!sortNewest)}>{sortNewest ? 'Newest first' : 'Oldest first'}</button></div>
    <div className="card table-card"><TripTable trips={filtered} trucks={trucks} onEdit={onEdit} onDelete={onDelete} /></div></>
}

function TripTable({ trips, trucks, onEdit, onDelete }: { trips: Trip[]; trucks: Truck[]; onEdit?: (trip: Trip) => void; onDelete?: (trip: Trip) => void }) {
  if (!trips.length) return <div className="empty compact"><ReceiptText size={38} /><h3>No trips found</h3></div>
  return <div className="table-scroll"><table><thead><tr><th>Date</th><th>Truck</th><th>Route</th><th>Fare</th><th>Expenses</th><th>Profit</th>{onEdit && <th>Actions</th>}</tr></thead><tbody>{trips.map((trip) => {
    const truck = trucks.find((item) => item.id === trip.truckId)
    return <tr key={trip.id}><td>{trip.date}</td><td>{truck?.name ?? '-'}</td><td>{trip.from} → {trip.to}</td><td>{formatPkr(trip.fare)}</td><td>{formatPkr(tripExpenses(trip))}</td><td className={tripProfit(trip) >= 0 ? 'positive' : 'negative'}>{formatPkr(tripProfit(trip))}</td>{onEdit && <td><div className="row-actions"><button onClick={() => onEdit(trip)} title="Edit"><Pencil size={16} /></button><button onClick={() => onDelete?.(trip)} title="Delete"><Trash2 size={16} /></button></div></td>}</tr>
  })}</tbody></table></div>
}

function Ledger({ trucks, trips, month, truckFilter, setTruckFilter }: { trucks: Truck[]; trips: Trip[]; month: string; truckFilter: string; setTruckFilter: (value: string) => void }) {
  const list = trips.filter((trip) => trip.date.startsWith(month) && (truckFilter === 'all' || trip.truckId === truckFilter)).sort((a, b) => b.date.localeCompare(a.date))
  return <><div className="page-heading"><div><h1>Ledger</h1><p>Monthly account ledger</p></div><select className="top-select" value={truckFilter} onChange={(e) => setTruckFilter(e.target.value)}><option value="all">All Trucks</option>{trucks.map((truck) => <option key={truck.id} value={truck.id}>{truck.name}</option>)}</select></div>
    <div className="card table-card"><TripTable trips={list} trucks={trucks} /></div></>
}

function Reports({ trucks, trips, month }: { trucks: Truck[]; trips: Trip[]; month: string }) {
  const rows = trucks.map((truck) => ({ truck, totals: calculateMonthly(truck, trips, month) }))
  const downloadCsv = () => {
    const header = 'Truck,Number,Fare,Diesel,Toll,Food,Challan,Commission,Repair,Other,Loss,Trip Expenses,Salary,Net Profit\n'
    const body = rows.map(({ truck, totals }) => [truck.name, truck.number, totals.fare, totals.diesel, totals.toll, totals.food, totals.challan, totals.commission, totals.repair, totals.other, totals.loss, totals.tripExpenses, totals.salary, totals.netProfit].join(',')).join('\n')
    downloadFile(`truck-report-${month}.csv`, header + body, 'text/csv')
  }
  const printReport = () => window.print()
  const downloadPdf = () => {
    const doc = new jsPDF()
    doc.setTextColor(22, 101, 52)
    doc.setFontSize(18); doc.text('ALI BHAI GOODS & TRANSPORT', 14, 18)
    doc.setTextColor(30, 41, 59); doc.setFontSize(12); doc.text(`Truck Hisab - Monthly Report (${month})`, 14, 28)
    autoTable(doc, { startY: 38, head: [['Truck', 'Fare', 'Expenses', 'Salary', 'Net Profit']], body: rows.map(({ truck, totals }) => [truck.name, totals.fare, totals.tripExpenses, totals.salary, totals.netProfit]) })
    doc.save(`truck-report-${month}.pdf`)
  }
  return <><div className="page-heading"><div><h1>Monthly Reports</h1><p>{month}</p></div><div className="heading-actions"><button className="btn secondary" onClick={downloadCsv}><FileSpreadsheet size={18} /> CSV</button><button className="btn secondary" onClick={printReport}>Print</button><button className="btn primary" onClick={downloadPdf}><Download size={18} /> PDF</button></div></div>
    <div className="report-grid">{rows.map(({ truck, totals }) => <div className="card report-card" key={truck.id}><div className="report-title"><div className="truck-avatar"><TruckIcon /></div><div><h2>{truck.name}</h2><span>{truck.number}</span></div></div><div className="report-lines">{[
      ['Fare', totals.fare], ['Diesel', totals.diesel], ['Toll', totals.toll], ['Food', totals.food], ['Challan', totals.challan],
      ['Commission', totals.commission], ['Repair', totals.repair], ['Other', totals.other], ['Loss', totals.loss],
      ['Trip Expenses', totals.tripExpenses], ['Monthly Salary', totals.salary],
    ].map(([label, value]) => <div key={String(label)}><span>{label}</span><b>{formatPkr(Number(value))}</b></div>)}</div><div className="report-net"><span>Net Profit</span><strong>{formatPkr(totals.netProfit)}</strong></div></div>)}</div></>
}

function SettingsPage({ trucks, selectedTruckId, setSelectedTruckId, onUpdate, onDelete }: { trucks: Truck[]; trips: Trip[]; selectedTruckId: string; setSelectedTruckId: (id: string) => void; onUpdate: (truck: Truck) => Promise<void>; onDelete: () => void }) {
  const truck = trucks.find((item) => item.id === selectedTruckId) ?? trucks[0]
  useEffect(() => { if (truck && !selectedTruckId) setSelectedTruckId(truck.id) }, [truck, selectedTruckId, setSelectedTruckId])
  const [name, setName] = useState(truck?.name ?? '')
  const [number, setNumber] = useState(truck?.number ?? '')
  const [salary, setSalary] = useState(truck ? String(truck.monthlySalary) : '')
  useEffect(() => { if (truck) { setName(truck.name); setNumber(truck.number); setSalary(truck.monthlySalary ? String(truck.monthlySalary) : '') } }, [truck])
  if (!truck) return <div className="empty"><Settings size={44} /><h3>No truck settings available</h3></div>
  return <><div className="page-heading"><div><h1>Truck Settings</h1><p>Name, number and monthly salary</p></div></div><form className="card form-card" onSubmit={(event) => { event.preventDefault(); void onUpdate({ ...truck, name: name.trim(), number: number.trim(), monthlySalary: blankToZero(salary) }) }}>
    <label>Select Truck<select value={truck.id} onChange={(e) => setSelectedTruckId(e.target.value)}>{trucks.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label>Truck Name<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
    <label>Truck Number<input required value={number} onChange={(e) => setNumber(e.target.value)} /></label>
    <label>Fixed Monthly Driver Salary<input type="number" min="0" value={salary} onChange={(e) => setSalary(e.target.value)} /></label>
    <div className="form-actions"><button type="button" className="btn danger" onClick={onDelete}><Trash2 size={18} /> Delete Truck</button><button type="submit" className="btn primary">Save Settings</button></div>
  </form></>
}

function Backup({ onRestored }: { onRestored: () => Promise<void> }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const backup = async () => {
    const data = await exportDatabase()
    downloadFile(`truck-hisab-backup-${today()}.json`, JSON.stringify(data, null, 2), 'application/json')
  }
  const restore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!window.confirm('Pura backup restore karna hai? Existing data replace ho jayega.')) { event.target.value = ''; return }
    try {
      const data = JSON.parse(await file.text())
      await importDatabase(data)
      await onRestored()
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Restore failed')
    } finally { event.target.value = '' }
  }
  const exportTrips = async () => {
    const trips = await getTrips()
    const trucks = await getTrucks()
    const header = 'Date,Truck,Truck Number,From,To,Fare,Diesel,Toll,Food,Challan,Commission,Repair,Other,Loss,Trip Expenses,Trip Profit,Notes\n'
    const body = trips.map((trip) => {
      const truck = trucks.find((item) => item.id === trip.truckId)
      const values = [trip.date, truck?.name ?? '', truck?.number ?? '', trip.from, trip.to, trip.fare, trip.diesel, trip.toll, trip.food, trip.challan, trip.commission, trip.repair, trip.other, trip.loss, tripExpenses(trip), tripProfit(trip), trip.notes]
      return values.map(csvValue).join(',')
    }).join('\n')
    downloadFile(`truck-hisab-trips-${today()}.csv`, header + body, 'text/csv')
  }
  return <><div className="page-heading"><div><h1>Backup &amp; Restore</h1><p>Data safe rakhein aur export karein</p></div></div><div className="backup-grid">
    <div className="card backup-card"><div className="backup-icon"><Download /></div><h2>JSON Backup</h2><p>Complete trucks aur trips ka backup download karein.</p><button className="btn primary" onClick={backup}>Download Backup</button></div>
    <div className="card backup-card"><div className="backup-icon"><Upload /></div><h2>JSON Restore</h2><p>Pehle se banaya backup restore karein.</p><input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={restore} /><button className="btn secondary" onClick={() => fileRef.current?.click()}>Choose Backup File</button></div>
    <div className="card backup-card"><div className="backup-icon"><FileSpreadsheet /></div><h2>CSV Trip Export</h2><p>Saari trips ko spreadsheet format mein export karein.</p><button className="btn secondary" onClick={exportTrips}>Export CSV</button></div>
  </div></>
}

function csvValue(value: string | number) {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url; link.download = name; link.click()
  URL.revokeObjectURL(url)
}

export default App

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import {
  ArrowLeft, BarChart3, CalendarDays, ChevronLeft, ChevronRight, DatabaseBackup, Download, FileSpreadsheet,
  Fuel, Home, Menu, Pencil, Plus, Printer, ReceiptText, Route, Search, Settings, Trash2,
  TrendingDown, TrendingUp, Truck as TruckIcon, Upload, UserRound, WalletCards, X, GraduationCap, History, Sun, Moon, LogOut,
} from 'lucide-react'
import TruckScene from './TruckScene'
import Onboarding from './Onboarding'
import { hasSeenOnboarding } from './onboardingStorage'
import { ProfitTrend, TruckBars, type MonthPoint } from './Charts'
import NamazBanner from './NamazBanner'
import { DateRangeFilter, TruckFilter, TruckSearch } from './Filters'
import { matchTruck } from './truckMatch'
import { AccountSettings } from './AuthGate'
import { currentUsername } from './security'
import { inRange, resolveRange, type DateRange } from './dateRange'

type Theme = 'light' | 'dark'
const THEME_KEY = 'truckhisab.theme'
const readTheme = (): Theme => { try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light' } catch { return 'light' } }
import './App.css'
import {
  calculateMonthly, formatDate, formatMonthLabel, formatPkr, localDate, localMonth, parseAmount,
  tripExpenses, tripProfit,
} from './calculations'
import { deleteTrip, deleteTruck, exportDatabase, getTrips, getTrucks, importDatabase, putTrip, putTruck } from './db'
import type { Trip, Truck } from './types'
import CityAutocomplete from './CityAutocomplete'

type Page = 'dashboard' | 'trucks' | 'truck' | 'add-truck' | 'add-trip' | 'history' | 'ledger' | 'reports' | 'settings' | 'backup'

const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto
  ? crypto.randomUUID()
  : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)

const moneyFields = ['fare', 'diesel', 'toll', 'food', 'challan', 'commission', 'repair', 'other', 'loss'] as const
type TripMoneyKey = typeof moneyFields[number]
const expenseFields = moneyFields.filter((field) => field !== 'fare')

const fieldLabels: Record<TripMoneyKey, string> = {
  fare: 'Fare / Income', diesel: 'Diesel / Fuel', toll: 'Toll Tax', food: 'Driver Food', challan: 'Challan',
  commission: 'Broker Commission', repair: 'Repair / Maintenance', other: 'Other Expenses', loss: 'Loss',
}

const byDate = (newest: boolean) => (a: Trip, b: Trip) => {
  const order = a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)
  return newest ? -order : order
}

const shiftMonth = (month: string, delta: number) => {
  const [year, monthIndex] = month.split('-').map(Number)
  return localMonth(new Date(year, monthIndex - 1 + delta, 1))
}

function App({ onLogout }: { onLogout: () => void }) {
  const [page, setPage] = useState<Page>('dashboard')
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [trips, setTrips] = useState<Trip[]>([])
  const [selectedTruckId, setSelectedTruckId] = useState('')
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)
  const [tripFormTruckId, setTripFormTruckId] = useState('')
  const [formKey, setFormKey] = useState(0)
  const [month, setMonthState] = useState(localMonth())
  const [search, setSearch] = useState('')
  const [truckFilter, setTruckFilter] = useState('all')
  const [truckQuery, setTruckQuery] = useState('')
  const [dateRange, setDateRange] = useState<DateRange>({ preset: 'month', from: '', to: '' })
  const [theme, setTheme] = useState<Theme>(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#070b16' : '#f3f6fb')
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* ignore */ }
  }, [theme])
  const [sortNewest, setSortNewest] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null)
  const [showTutorial, setShowTutorial] = useState(() => !hasSeenOnboarding())

  // Spotlight glow that follows the pointer over cards
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const card = (event.target as HTMLElement | null)?.closest?.('.spot') as HTMLElement | null
      if (!card) return
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`)
      card.style.setProperty('--my', `${event.clientY - rect.top}px`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const setMonth = (value: string) => { if (/^\d{4}-\d{2}$/.test(value)) setMonthState(value) }
  const notify = (text: string) => setToast({ text, id: Date.now() })

  const refresh = async () => {
    const [nextTrucks, nextTrips] = await Promise.all([getTrucks(), getTrips()])
    setTrucks(nextTrucks.sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
    setTrips(nextTrips)
  }

  useEffect(() => {
    let active = true
    Promise.all([getTrucks(), getTrips()])
      .then(([nextTrucks, nextTrips]) => {
        if (!active) return
        setTrucks(nextTrucks.sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
        setTrips(nextTrips)
      })
      .catch((error: unknown) => { if (active) setLoadError(error instanceof Error ? error.message : 'Database open nahi ho saka') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const navigate = (next: Page, truckId?: string) => {
    if (truckId) setSelectedTruckId(truckId)
    setMenuOpen(false)
    setPage(next)
    window.scrollTo({ top: 0 })
  }

  const openTripForm = (trip: Trip | null, truckId = '') => {
    setEditingTrip(trip)
    setTripFormTruckId(truckId)
    setFormKey((key) => key + 1)
    navigate('add-trip')
  }

  const selectedTruck = trucks.find((truck) => truck.id === selectedTruckId)
  const dashboard = useMemo(() => {
    let income = 0, expenses = 0, salaries = 0, profit = 0, count = 0
    for (const truck of trucks) {
      const totals = calculateMonthly(truck, trips.filter((trip) => trip.truckId === truck.id), month)
      income += totals.fare; expenses += totals.tripExpenses; salaries += totals.salary
      profit += totals.netProfit; count += totals.tripCount
    }
    return { income, expenses, salaries, profit, trips: count }
  }, [trucks, trips, month])

  if (loading) return <Splash />
  if (loadError) return <div className="loading error">Data load nahi ho saka: {loadError}</div>

  const navItems: { id: Page; label: string; icon: typeof Home; group: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, group: 'Overview' },
    { id: 'trucks', label: 'All Trucks', icon: TruckIcon, group: 'Overview' },
    { id: 'add-trip', label: 'Add Trip', icon: ReceiptText, group: 'Entries' },
    { id: 'add-truck', label: 'Add Truck', icon: Plus, group: 'Entries' },
    { id: 'history', label: 'Trip History', icon: Search, group: 'Accounts' },
    { id: 'ledger', label: 'Ledger', icon: WalletCards, group: 'Accounts' },
    { id: 'reports', label: 'Monthly Reports', icon: BarChart3, group: 'Accounts' },
    { id: 'settings', label: 'Settings', icon: Settings, group: 'System' },
    { id: 'backup', label: 'Backup & Restore', icon: DatabaseBackup, group: 'System' },
  ]
  const groups = [...new Set(navItems.map((item) => item.group))]
  const activeNav: Page = page === 'truck' ? 'trucks' : page

  return (
    <div className="app-shell">
      <div className={menuOpen ? 'scrim show' : 'scrim'} onClick={() => setMenuOpen(false)} />
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <div className="logo-mark"><img src="/app-logo.svg" alt="" width="46" height="46" /></div>
          <div><strong>Truck Hisab</strong><small>ALI BHAI GOODS &amp; TRANSPORT</small></div>
          <button className="sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav>
          {groups.map((group) => (
            <div className="nav-group" key={group}>
              <span className="nav-group-label">{group}</span>
              {navItems.filter((item) => item.group === group).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  className={activeNav === id ? 'active' : ''}
                  onClick={() => (id === 'add-trip' ? openTripForm(null) : navigate(id))}
                >
                  <Icon size={18} /><span>{label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        <button className="tutorial-btn" onClick={() => { setMenuOpen(false); setShowTutorial(true) }}>
          <GraduationCap size={18} /><span>App Tutorial</span><ChevronRight size={16} />
        </button>
        <button className="logout-btn" onClick={() => { setMenuOpen(false); onLogout() }}>
          <UserRound size={17} /><span>{currentUsername()}</span><LogOut size={16} /><b>Logout</b>
        </button>
        <div className="urdu-brand urdu">علی بھائی گڈز اینڈ ٹرانسپورٹ</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <div className="topbar-title">
            <strong>Truck Hisab</strong>
            <span className="urdu">ٹرکوں کا روزانہ حساب اور ماہانہ رپورٹ</span>
          </div>
          <div className="month-control">
            <button onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month"><ChevronLeft size={18} /></button>
            <label className="month-pick" title="Mahina chunein">
              <CalendarDays size={16} />
              <span className="month-long">{formatMonthLabel(month)}</span>
              <span className="month-short">{new Intl.DateTimeFormat('en-PK', { month: 'short', year: 'numeric' }).format(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1))}</span>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Select month" />
            </label>
            <button onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Next month"><ChevronRight size={18} /></button>
          </div>
          <button className={`theme-toggle ${theme}`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
            <span className="theme-icon sun"><Sun size={18} /></span>
            <span className="theme-icon moon"><Moon size={18} /></span>
          </button>
        </header>
        <NamazBanner />

        <div className="content page-anim" key={`${page}-${page === 'truck' ? selectedTruckId : ''}`}>
          {page === 'dashboard' && (
            <Dashboard
              trucks={trucks} trips={trips} month={month} summary={dashboard}
              onAddTruck={() => navigate('add-truck')}
              onAddTrip={() => openTripForm(null)}
              onTruck={(id) => navigate('truck', id)}
              onHistory={() => navigate('history')}
              onMonth={setMonth}
            />
          )}
          {page === 'trucks' && <TruckList trucks={trucks} trips={trips} month={month} onTruck={(id) => navigate('truck', id)} onAdd={() => navigate('add-truck')} />}
          {page === 'truck' && (selectedTruck ? (
            <TruckAccount
              truck={selectedTruck} trips={trips} month={month}
              onBack={() => navigate('trucks')} onEdit={() => navigate('settings', selectedTruck.id)}
              onAddTrip={() => openTripForm(null, selectedTruck.id)}
              onEditTrip={(trip) => openTripForm(trip)}
              onDeleteTrip={(trip) => void handleDeleteTrip(trip)}
              onDelete={() => void handleDeleteTruck(selectedTruck)}
            />
          ) : <EmptyState icon={<TruckIcon size={40} />} title="Truck nahi mila" action={<button className="btn primary" onClick={() => navigate('trucks')}>All Trucks</button>} />)}
          {page === 'add-truck' && (
            <AddTruck
              onCancel={() => navigate('trucks')}
              onSave={async (truck) => run(async () => {
                await putTruck(truck); await refresh(); notify('Truck save ho gaya'); navigate('truck', truck.id)
              })}
            />
          )}
          {page === 'add-trip' && (
            <TripForm
              key={formKey}
              trucks={trucks} trip={editingTrip} defaultTruckId={tripFormTruckId}
              onAddTruck={() => navigate('add-truck')}
              onCancel={() => { setEditingTrip(null); navigate('history') }}
              onSave={async (trip, addAnother) => run(async () => {
                const wasEditing = Boolean(editingTrip)
                await putTrip(trip); await refresh()
                notify(wasEditing ? 'Trip update ho gayi' : 'Trip save ho gayi')
                if (trip.date.slice(0, 7) !== month) setMonth(trip.date.slice(0, 7))
                if (addAnother && !wasEditing) openTripForm(null, trip.truckId)
                else { setEditingTrip(null); navigate('history') }
              })}
            />
          )}
          {page === 'history' && (
            <TripHistory
              trucks={trucks} trips={trips} search={search} setSearch={setSearch}
              truckFilter={truckFilter} setTruckFilter={setTruckFilter} truckQuery={truckQuery} setTruckQuery={setTruckQuery}
              dateRange={dateRange} setDateRange={setDateRange}
              month={month} sortNewest={sortNewest} setSortNewest={setSortNewest}
              onEdit={(trip) => openTripForm(trip)}
              onDelete={(trip) => void handleDeleteTrip(trip)}
              onAdd={() => openTripForm(null)}
            />
          )}
          {page === 'ledger' && <Ledger trucks={trucks} trips={trips} month={month} truckFilter={truckFilter} setTruckFilter={setTruckFilter} truckQuery={truckQuery} setTruckQuery={setTruckQuery} />}
          {page === 'reports' && <Reports trucks={trucks} trips={trips} month={month} />}
          {page === 'settings' && (
            <SettingsPage
              trucks={trucks} selectedTruckId={selectedTruckId} setSelectedTruckId={setSelectedTruckId}
              onAddTruck={() => navigate('add-truck')}
              onUpdate={async (truck) => run(async () => { await putTruck(truck); await refresh(); notify('Settings update ho gayi') })}
              onDelete={(truck) => void handleDeleteTruck(truck)}
              onNotify={notify} onLogout={onLogout}
            />
          )}
          {page === 'backup' && <Backup trucks={trucks} trips={trips} onRestored={async () => { await refresh(); setSelectedTruckId(''); notify('Backup restore ho gaya') }} />}
        </div>
      </main>
      <nav className="bottom-nav" aria-label="Quick navigation">
        <button className={activeNav === 'dashboard' ? 'active' : ''} onClick={() => navigate('dashboard')}><Home size={20} /><span>Home</span></button>
        <button className={activeNav === 'history' ? 'active' : ''} onClick={() => navigate('history')}><History size={20} /><span>Trips</span></button>
        <button className="fab" onClick={() => openTripForm(null)} aria-label="Add trip"><Plus size={26} /></button>
        <button className={activeNav === 'ledger' ? 'active' : ''} onClick={() => navigate('ledger')}><WalletCards size={20} /><span>Ledger</span></button>
        <button className={activeNav === 'reports' ? 'active' : ''} onClick={() => navigate('reports')}><BarChart3 size={20} /><span>Reports</span></button>
      </nav>
      {toast && <div className="toast" key={toast.id}>{toast.text}</div>}
      {showTutorial && <Onboarding onClose={() => setShowTutorial(false)} />}
    </div>
  )

  async function run(task: () => Promise<void>) {
    try { await task() } catch (error) {
      window.alert(`Save nahi ho saka: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async function handleDeleteTrip(trip: Trip) {
    if (!window.confirm(`${formatDate(trip.date)} · ${trip.from} → ${trip.to}\nKya aap is trip ko delete karna chahte hain?`)) return
    await run(async () => { await deleteTrip(trip.id); await refresh(); notify('Trip delete ho gayi') })
  }

  async function handleDeleteTruck(truck: Truck) {
    const count = trips.filter((trip) => trip.truckId === truck.id).length
    if (!window.confirm(`"${truck.name}" aur iske ${count} trips delete karne hain? Ye wapas nahi aayenge.`)) return
    await run(async () => {
      await deleteTruck(truck.id); await refresh()
      setSelectedTruckId('')
      if (truckFilter === truck.id) setTruckFilter('all')
      notify('Truck delete ho gaya'); navigate('trucks')
    })
  }
}

/* ---------- Shared bits ---------- */

function PageHeading({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="page-heading">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      {actions && <div className="heading-actions">{actions}</div>}
    </div>
  )
}

function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return <div className="empty"><div className="empty-icon">{icon}</div><h3>{title}</h3>{text && <p>{text}</p>}{action}</div>
}

function Stat({ label, value, icon, tone, hint }: { label: string; value: ReactNode; icon: ReactNode; tone: string; hint?: string }) {
  return (
    <div className={`stat-card spot tone-${tone}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-body"><span>{label}</span><strong>{value}</strong>{hint && <small>{hint}</small>}</div>
    </div>
  )
}

function Splash() {
  return (
    <div className="splash" role="status" aria-label="Loading">
      <div className="ob-aurora" aria-hidden><i /><i /><i /></div>
      <div className="splash-inner">
        <div className="splash-logo"><img src="/app-logo.svg" alt="Truck Hisab logo" width="84" height="84" /></div>
        <h1>Truck Hisab</h1>
        <p>ALI BHAI GOODS &amp; TRANSPORT</p>
        <div className="splash-scene"><TruckScene /></div>
        <div className="splash-bar"><i /></div>
      </div>
    </div>
  )
}

/** Smoothly counts from the previous value to the new one. */
function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0)
  const fromRef = useRef(0)
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const from = fromRef.current
    const length = reduce ? 0 : duration
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = length === 0 ? 1 : Math.min(1, (now - start) / length)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(from + (target - from) * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
      else fromRef.current = target
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); fromRef.current = target }
  }, [target, duration])
  return value
}

function CountMoney({ value }: { value: number }) {
  return <>{formatPkr(useCountUp(value))}</>
}

function CountNumber({ value }: { value: number }) {
  return <>{useCountUp(value, 500)}</>
}

function Money({ value, signed }: { value: number; signed?: boolean }) {
  return <span className={signed ? (value >= 0 ? 'positive' : 'negative') : undefined}>{formatPkr(value)}</span>
}

/* ---------- Dashboard ---------- */

function Dashboard({ trucks, trips, month, summary, onAddTruck, onAddTrip, onTruck, onHistory, onMonth }: {
  trucks: Truck[]; trips: Trip[]; month: string
  summary: { income: number; expenses: number; salaries: number; profit: number; trips: number }
  onAddTruck: () => void; onAddTrip: () => void; onTruck: (id: string) => void; onHistory: () => void; onMonth: (month: string) => void
}) {
  const truckIds = new Set(trucks.map((truck) => truck.id))
  const recent = trips.filter((trip) => trip.date.startsWith(month) && truckIds.has(trip.truckId)).sort(byDate(true)).slice(0, 5)
  const margin = summary.income > 0 ? Math.round((summary.profit / summary.income) * 100) : 0
  const costTotal = summary.expenses + summary.salaries
  const expensePct = costTotal > 0 ? (summary.expenses / costTotal) * 100 : 0
  const avg = summary.trips ? Math.round((summary.income - summary.expenses) / summary.trips) : 0

  const trend: MonthPoint[] = Array.from({ length: 6 }, (_, i) => {
    const key = shiftMonth(month, i - 5)
    let income = 0, expenses = 0, net = 0
    for (const truck of trucks) {
      const totals = calculateMonthly(truck, trips.filter((trip) => trip.truckId === truck.id), key)
      income += totals.fare; expenses += totals.tripExpenses + totals.salary; net += totals.netProfit
    }
    const [y, m] = key.split('-').map(Number)
    return { month: key, label: new Intl.DateTimeFormat('en-PK', { month: 'short' }).format(new Date(y, m - 1, 1)), income, expenses, net }
  })
  const truckRows = trucks.map((truck) => ({ id: truck.id, name: truck.name, net: calculateMonthly(truck, trips.filter((trip) => trip.truckId === truck.id), month).netProfit }))
    .sort((a, b) => b.net - a.net)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Subah bakhair' : hour < 17 ? 'Assalam o Alaikum' : 'Shaam bakhair'

  return (
    <>
      <section className="hero-card">
        <div className="hero-scene" aria-hidden><TruckScene /></div>
        <div className="hero-shade" aria-hidden />
        <div className="hero-content">
          <div className="hero-main">
            <span className="hero-greet">{greeting} 👋</span>
            <span className="hero-label">Net Profit · {formatMonthLabel(month)}</span>
            <strong className={summary.profit >= 0 ? 'hero-value' : 'hero-value loss'}><CountMoney value={summary.profit} /></strong>
            <span className="hero-sub">
              {summary.profit >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              {summary.income > 0 ? `${margin}% margin on ${formatPkr(summary.income)} income` : 'Is mahine abhi koi income nahi'}
            </span>
            <div className="hero-actions">
              <button className="btn gold" onClick={onAddTrip}><Plus size={18} /> Add Trip</button>
              <button className="btn glass" onClick={onAddTruck}><TruckIcon size={18} /> Add Truck</button>
            </div>
          </div>
          <div className="hero-split">
            <div><span><i className="dot amber" />Trip expenses</span><b><CountMoney value={summary.expenses} /></b></div>
            <div><span><i className="dot violet" />Driver salaries</span><b><CountMoney value={summary.salaries} /></b></div>
            <div className="hero-bar" aria-hidden><i style={{ width: `${expensePct}%` }} /></div>
          </div>
        </div>
      </section>

      <div className="stats-grid">
        <Stat label="Total Trucks" value={<CountNumber value={trucks.length} />} icon={<TruckIcon size={22} />} tone="teal" />
        <Stat label="Monthly Income" value={<CountMoney value={summary.income} />} icon={<WalletCards size={22} />} tone="blue" />
        <Stat label="Trip Expenses" value={<CountMoney value={summary.expenses} />} icon={<Fuel size={22} />} tone="amber" />
        <Stat label="Driver Salaries" value={<CountMoney value={summary.salaries} />} icon={<UserRound size={22} />} tone="violet" />
        <Stat label="Monthly Trips" value={<CountNumber value={summary.trips} />} icon={<Route size={22} />} tone="slate" />
        <Stat label="Avg. Profit / Trip" value={summary.trips ? <CountMoney value={avg} /> : '—'} icon={<BarChart3 size={22} />} tone="green" hint="Salary se pehle" />
      </div>

      {trucks.length > 0 && (
        <div className="chart-grid">
          <div className="card chart-card spot">
            <div className="chart-head"><div><h2>Net Profit Trend</h2><span>Pichle 6 mahine · bar par click karke mahina badlein</span></div></div>
            <ProfitTrend points={trend} activeMonth={month} onSelect={onMonth} />
          </div>
          <div className="card chart-card spot">
            <div className="chart-head"><div><h2>Truck Ranking</h2><span>Net profit · {formatMonthLabel(month)}</span></div></div>
            <TruckBars rows={truckRows} onSelect={onTruck} />
          </div>
        </div>
      )}

      <div className="section-head"><h2>Truck Accounts</h2></div>
      {trucks.length === 0 ? (
        <EmptyState icon={<TruckIcon size={40} />} title="Abhi koi truck nahi hai" text="Sab se pehle apna truck add karein." action={<button className="btn primary" onClick={onAddTruck}><Plus size={18} /> Add Truck</button>} />
      ) : (
        <div className="truck-grid">{trucks.map((truck) => <TruckCard key={truck.id} truck={truck} trips={trips} month={month} onClick={() => onTruck(truck.id)} />)}</div>
      )}

      {recent.length > 0 && (
        <>
          <div className="section-head"><h2>Recent Trips</h2><button className="link-btn" onClick={onHistory}>Sab dekhein <ChevronRight size={16} /></button></div>
          <div className="card table-card"><TripTable trips={recent} trucks={trucks} /></div>
        </>
      )}
    </>
  )
}

function TruckCard({ truck, trips, month, onClick }: { truck: Truck; trips: Trip[]; month: string; onClick: () => void }) {
  const totals = calculateMonthly(truck, trips.filter((trip) => trip.truckId === truck.id), month)
  return (
    <button className="truck-card spot" onClick={onClick}>
      <div className="truck-card-head">
        <div className="truck-avatar"><TruckIcon size={22} /></div>
        <div className="truck-card-name"><strong>{truck.name}</strong><span className="plate">{truck.number}</span></div>
        <span className="trip-pill">{totals.tripCount} trips</span>
      </div>
      <div className="truck-metrics">
        <div><span>Income</span><b>{formatPkr(totals.fare)}</b></div>
        <div><span>Expenses</span><b>{formatPkr(totals.tripExpenses)}</b></div>
        <div><span>Salary</span><b>{formatPkr(totals.salary)}</b></div>
        <div><span>Net Profit</span><b><Money value={totals.netProfit} signed /></b></div>
      </div>
    </button>
  )
}

/* ---------- Trucks ---------- */

function AddTruck({ onSave, onCancel }: { onSave: (truck: Truck) => Promise<void>; onCancel: () => void }) {
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [salary, setSalary] = useState('')
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !number.trim() || saving) return
    setSaving(true)
    await onSave({ id: uid(), name: name.trim(), number: number.trim().toUpperCase(), monthlySalary: parseAmount(salary), createdAt: new Date().toISOString() })
    setSaving(false)
  }
  return (
    <>
      <PageHeading title="Add Truck" subtitle="Naya truck aur monthly salary add karein" />
      <form className="card form-card" onSubmit={submit}>
        <label>Truck Name<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Hino 1" /></label>
        <label>Truck Number<input required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. LES-1234" /></label>
        <label>Fixed Monthly Driver Salary<input type="number" inputMode="numeric" min="0" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="Rs 0" /></label>
        <div className="form-actions">
          <button type="button" className="btn secondary" onClick={onCancel}>Cancel</button>
          <button className="btn primary" type="submit" disabled={saving}><Plus size={18} /> Save Truck</button>
        </div>
      </form>
    </>
  )
}

function TruckList({ trucks, trips, month, onTruck, onAdd }: { trucks: Truck[]; trips: Trip[]; month: string; onTruck: (id: string) => void; onAdd: () => void }) {
  const [query, setQuery] = useState('')
  const shown = trucks.filter((truck) => matchTruck(truck, query))
  return (
    <>
      <PageHeading title="All Trucks" subtitle={`${trucks.length} trucks · ${formatMonthLabel(month)}`} actions={<button className="btn primary" onClick={onAdd}><Plus size={18} /> Add Truck</button>} />
      {trucks.length === 0
        ? <EmptyState icon={<TruckIcon size={40} />} title="Abhi koi truck nahi hai" text="Pehla truck add karein." action={<button className="btn primary" onClick={onAdd}><Plus size={18} /> Add Truck</button>} />
        : <>
          <div className="filter-panel card compact"><TruckSearch value={query} onChange={setQuery} count={shown.length} total={trucks.length} /></div>
          {shown.length === 0 && <EmptyState icon={<Search size={36} />} title="Is naam ya number ka truck nahi mila" action={<button className="btn secondary" onClick={() => setQuery('')}><X size={16} /> Clear</button>} />}
          <div className="truck-grid">{shown.map((truck) => <TruckCard key={truck.id} truck={truck} trips={trips} month={month} onClick={() => onTruck(truck.id)} />)}</div>
        </>}
    </>
  )
}

function TruckAccount({ truck, trips, month, onBack, onEdit, onAddTrip, onEditTrip, onDeleteTrip, onDelete }: {
  truck: Truck; trips: Trip[]; month: string; onBack: () => void; onEdit: () => void; onAddTrip: () => void
  onEditTrip: (trip: Trip) => void; onDeleteTrip: (trip: Trip) => void; onDelete: () => void
}) {
  const ownTrips = trips.filter((trip) => trip.truckId === truck.id)
  const totals = calculateMonthly(truck, ownTrips, month)
  const truckTrips = ownTrips.filter((trip) => trip.date.startsWith(month)).sort(byDate(true))
  return (
    <>
      <button className="back-btn" onClick={onBack}><ArrowLeft size={18} /> All Trucks</button>
      <PageHeading
        title={truck.name}
        subtitle={<span className="plate">{truck.number}</span>}
        actions={<><button className="btn secondary" onClick={onEdit}><Pencil size={16} /> Edit</button><button className="btn danger" onClick={onDelete}><Trash2 size={16} /> Delete</button><button className="btn primary" onClick={onAddTrip}><Plus size={18} /> Add Trip</button></>}
      />
      <div className="stats-grid four">
        <Stat label="Fare" value={formatPkr(totals.fare)} icon={<WalletCards size={22} />} tone="blue" hint={`${totals.tripCount} trips`} />
        <Stat label="Trip Expenses" value={formatPkr(totals.tripExpenses)} icon={<Fuel size={22} />} tone="amber" />
        <Stat label="Salary" value={formatPkr(totals.salary)} icon={<UserRound size={22} />} tone="violet" />
        <Stat label="Net Profit" value={formatPkr(totals.netProfit)} icon={<BarChart3 size={22} />} tone={totals.netProfit >= 0 ? 'green' : 'red'} />
      </div>
      <div className="card table-card"><div className="table-title"><h2>Trips · {formatMonthLabel(month)}</h2></div><TripTable trips={truckTrips} trucks={[truck]} onEdit={onEditTrip} onDelete={onDeleteTrip} /></div>
    </>
  )
}

/* ---------- Trip form ---------- */

type MoneyDraft = Record<TripMoneyKey, string>

function TripForm({ trucks, trip, defaultTruckId, onSave, onCancel, onAddTruck }: {
  trucks: Truck[]; trip: Trip | null; defaultTruckId: string
  onSave: (trip: Trip, addAnother: boolean) => Promise<void>; onCancel: () => void; onAddTruck: () => void
}) {
  const initialTruck = trip?.truckId ?? (trucks.some((truck) => truck.id === defaultTruckId) ? defaultTruckId : trucks[0]?.id ?? '')
  const [truckId, setTruckId] = useState(initialTruck)
  const [date, setDate] = useState(trip?.date ?? localDate())
  const [from, setFrom] = useState(trip?.from ?? '')
  const [to, setTo] = useState(trip?.to ?? '')
  const [notes, setNotes] = useState(trip?.notes ?? '')
  const [money, setMoney] = useState<MoneyDraft>(() => Object.fromEntries(
    moneyFields.map((field) => [field, trip && trip[field] ? String(trip[field]) : '']),
  ) as MoneyDraft)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const addAnother = useRef(false)

  const amounts = Object.fromEntries(moneyFields.map((field) => [field, parseAmount(money[field])])) as Record<TripMoneyKey, number>
  const preview: Trip = { id: '', createdAt: '', truckId, date, from, to, notes, ...amounts }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (saving) return
    if (!truckId || !date) { setError('Truck aur date zaroori hain'); return }
    if (!from.trim() || !to.trim()) { setError('From aur To city likhein'); return }
    setError('')
    setSaving(true)
    await onSave({
      ...preview, from: from.trim(), to: to.trim(), notes: notes.trim(),
      id: trip?.id ?? uid(), createdAt: trip?.createdAt ?? new Date().toISOString(),
    }, addAnother.current)
    setSaving(false)
  }

  if (trucks.length === 0) {
    return <><PageHeading title="Add Trip" /><EmptyState icon={<TruckIcon size={40} />} title="Pehle truck add karein" text="Trip ke liye kam az kam ek truck zaroori hai." action={<button className="btn primary" onClick={onAddTruck}><Plus size={18} /> Add Truck</button>} /></>
  }

  const profit = tripProfit(preview)
  return (
    <>
      <PageHeading title={trip ? 'Edit Trip' : 'Add Trip'} subtitle="Daily trip aur expense details" />
      <form className="trip-layout" onSubmit={submit}>
        <div className="card trip-form">
          <h3><Route size={18} /> Trip Details</h3>
          <div className="form-grid">
            <label>Date<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Truck<select required value={truckId} onChange={(e) => setTruckId(e.target.value)}><option value="">Select truck</option>{trucks.map((truck) => <option key={truck.id} value={truck.id}>{truck.name} — {truck.number}</option>)}</select></label>
            <CityAutocomplete label="Kahan se / From City" required value={from} onChange={setFrom} />
            <CityAutocomplete label="Kahan tak / To City" required value={to} onChange={setTo} />
          </div>

          <h3><WalletCards size={18} /> Income</h3>
          <div className="form-grid">
            <MoneyInput field="fare" value={money.fare} onChange={(value) => setMoney({ ...money, fare: value })} highlight />
          </div>

          <h3><Fuel size={18} /> Expenses</h3>
          <div className="form-grid three">
            {expenseFields.map((field) => (
              <MoneyInput key={field} field={field} value={money[field]} onChange={(value) => setMoney({ ...money, [field]: value })} />
            ))}
          </div>
          <label className="notes-label">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Maal, party, bilty number..." /></label>
        </div>

        <aside className="card trip-summary">
          <h3>Trip Summary</h3>
          <div className="summary-line"><span>Fare</span><b>{formatPkr(preview.fare)}</b></div>
          <div className="summary-line"><span>Expenses</span><b>− {formatPkr(tripExpenses(preview))}</b></div>
          <div className={profit >= 0 ? 'summary-total' : 'summary-total loss'}><span>Trip Profit</span><strong>{formatPkr(profit)}</strong></div>
          {error && <div className="form-error">{error}</div>}
          <div className="summary-actions">
            <button type="submit" className="btn primary block" disabled={saving} onClick={() => { addAnother.current = false }}><ReceiptText size={18} /> {trip ? 'Update Trip' : 'Save Trip'}</button>
            {!trip && <button type="submit" className="btn secondary block" disabled={saving} onClick={() => { addAnother.current = true }}><Plus size={18} /> Save &amp; Add Another</button>}
            <button type="button" className="btn ghost block" onClick={onCancel}><X size={18} /> Cancel</button>
          </div>
        </aside>
      </form>
    </>
  )
}

function MoneyInput({ field, value, onChange, highlight }: { field: TripMoneyKey; value: string; onChange: (value: string) => void; highlight?: boolean }) {
  return (
    <label className={highlight ? 'money-label highlight' : 'money-label'}>
      {fieldLabels[field]}
      <div className="money-input"><span>Rs</span><input type="number" inputMode="numeric" min="0" step="1" value={value} placeholder="0" onChange={(e) => onChange(e.target.value)} onWheel={(e) => e.currentTarget.blur()} /></div>
    </label>
  )
}

/* ---------- History / tables ---------- */

function TripHistory({ trucks: allTrucks, trips, search, setSearch, truckFilter: rawTruckFilter, setTruckFilter, truckQuery, setTruckQuery, dateRange, setDateRange, month, sortNewest, setSortNewest, onEdit, onDelete, onAdd }: {
  trucks: Truck[]; trips: Trip[]; search: string; setSearch: (value: string) => void; truckFilter: string; setTruckFilter: (value: string) => void
  truckQuery: string; setTruckQuery: (value: string) => void
  dateRange: DateRange; setDateRange: (value: DateRange) => void; month: string; sortNewest: boolean; setSortNewest: (value: boolean) => void
  onEdit: (trip: Trip) => void; onDelete: (trip: Trip) => void; onAdd: () => void
}) {
  const trucks = allTrucks.filter((truck) => matchTruck(truck, truckQuery))
  const truckFilter = trucks.some((truck) => truck.id === rawTruckFilter) ? rawTruckFilter : 'all'
  const truckById = new Map(trucks.map((truck) => [truck.id, truck]))
  const allById = new Map(allTrucks.map((truck) => [truck.id, truck]))
  const term = search.trim().toLowerCase()
  const range = resolveRange(dateRange, month)
  const inDates = trips.filter((trip) => truckById.has(trip.truckId) && inRange(trip.date, range))
  const filtered = inDates.filter((trip) => {
    const truck = truckById.get(trip.truckId)!
    const text = `${trip.from} ${trip.to} ${truck.name} ${truck.number} ${trip.notes}`.toLowerCase()
    return (!term || text.includes(term)) && (truckFilter === 'all' || trip.truckId === truckFilter)
  }).sort(byDate(sortNewest))
  const fare = filtered.reduce((sum, trip) => sum + trip.fare, 0)
  const expenses = filtered.reduce((sum, trip) => sum + tripExpenses(trip), 0)
  const hasFilters = Boolean(term || truckQuery.trim() || truckFilter !== 'all' || dateRange.preset !== 'month')

  return (
    <>
      <PageHeading title="Trip History" subtitle={`${filtered.length} trips · ${range.label}`} actions={<button className="btn primary" onClick={onAdd}><Plus size={18} /> Add Trip</button>} />
      <div className="filter-panel card">
        <DateRangeFilter range={dateRange} onChange={setDateRange} label={range.label} />
        <TruckFilter trucks={allTrucks} trips={trips.filter((trip) => allById.has(trip.truckId) && inRange(trip.date, range))} value={truckFilter} onChange={setTruckFilter} query={truckQuery} onQuery={setTruckQuery} />
        <div className="filter-row">
          <label className="search-box"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Route, truck ya notes search karein" /></label>
          <button className="btn secondary" onClick={() => setSortNewest(!sortNewest)}>{sortNewest ? 'Newest first' : 'Oldest first'}</button>
          {hasFilters && <button className="btn ghost" onClick={() => { setSearch(''); setTruckFilter('all'); setTruckQuery(''); setDateRange({ preset: 'month', from: '', to: '' }) }}><X size={16} /> Clear</button>}
        </div>
      </div>
      <div className="summary-strip">
        <div><span>Fare</span><b>{formatPkr(fare)}</b></div>
        <div><span>Expenses</span><b>{formatPkr(expenses)}</b></div>
        <div><span>Trip Profit</span><b><Money value={fare - expenses} signed /></b></div>
      </div>
      <div className="card table-card"><TripTable trips={filtered} trucks={allTrucks} onEdit={onEdit} onDelete={onDelete} /></div>
    </>
  )
}

function TripTable({ trips, trucks, onEdit, onDelete }: { trips: Trip[]; trucks: Truck[]; onEdit?: (trip: Trip) => void; onDelete?: (trip: Trip) => void }) {
  if (!trips.length) return <div className="empty compact"><div className="empty-icon"><ReceiptText size={32} /></div><h3>Koi trip nahi mili</h3></div>
  const truckById = new Map(trucks.map((truck) => [truck.id, truck]))
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>Date</th><th>Truck</th><th>Route</th><th className="num">Fare</th><th className="num">Expenses</th><th className="num">Profit</th>{onEdit && <th className="actions-col" />}</tr></thead>
        <tbody>{trips.map((trip) => {
          const truck = truckById.get(trip.truckId)
          return (
            <tr key={trip.id}>
              <td data-label="Date">{formatDate(trip.date)}</td>
              <td data-label="Truck"><b>{truck?.name ?? '-'}</b></td>
              <td data-label="Route"><span className="route">{trip.from} <ChevronRight size={14} /> {trip.to}</span>{trip.notes && <small className="row-note">{trip.notes}</small>}</td>
              <td data-label="Fare" className="num">{formatPkr(trip.fare)}</td>
              <td data-label="Expenses" className="num">{formatPkr(tripExpenses(trip))}</td>
              <td data-label="Profit" className="num"><Money value={tripProfit(trip)} signed /></td>
              {onEdit && <td className="actions-col"><div className="row-actions"><button onClick={() => onEdit(trip)} title="Edit" aria-label="Edit trip"><Pencil size={15} /></button><button className="del" onClick={() => onDelete?.(trip)} title="Delete" aria-label="Delete trip"><Trash2 size={15} /></button></div></td>}
            </tr>
          )
        })}</tbody>
      </table>
    </div>
  )
}

/* ---------- Ledger ---------- */

function Ledger({ trucks: allTrucks, trips, month, truckFilter: rawTruckFilter, setTruckFilter, truckQuery, setTruckQuery }: {
  trucks: Truck[]; trips: Trip[]; month: string; truckFilter: string; setTruckFilter: (value: string) => void; truckQuery: string; setTruckQuery: (value: string) => void
}) {
  const trucks = allTrucks.filter((truck) => matchTruck(truck, truckQuery))
  const truckFilter = trucks.some((truck) => truck.id === rawTruckFilter) ? rawTruckFilter : 'all'
  const truckById = new Map(trucks.map((truck) => [truck.id, truck]))
  const shownTrucks = trucks.filter((truck) => truckFilter === 'all' || truck.id === truckFilter)
  type Entry = { key: string; date: string; truck: string; detail: string; credit: number; debit: number }
  const entries: Entry[] = []
  for (const trip of trips.filter((item) => item.date.startsWith(month) && truckById.has(item.truckId) && (truckFilter === 'all' || item.truckId === truckFilter)).sort(byDate(false))) {
    const truck = truckById.get(trip.truckId)!
    const expenseParts = expenseFields.filter((field) => trip[field] > 0).map((field) => `${fieldLabels[field].split(' /')[0]} ${formatPkr(trip[field])}`)
    entries.push({ key: `${trip.id}-c`, date: trip.date, truck: truck.name, detail: `Fare: ${trip.from} → ${trip.to}`, credit: trip.fare, debit: 0 })
    if (tripExpenses(trip) > 0) entries.push({ key: `${trip.id}-d`, date: trip.date, truck: truck.name, detail: expenseParts.join(', '), credit: 0, debit: tripExpenses(trip) })
  }
  for (const truck of shownTrucks) {
    if (truck.monthlySalary > 0) entries.push({ key: `${truck.id}-salary`, date: `${month}-99`, truck: truck.name, detail: 'Driver monthly salary', credit: 0, debit: truck.monthlySalary })
  }
  let balance = 0
  const rows = entries.map((entry) => { balance += entry.credit - entry.debit; return { ...entry, balance } })
  const credit = entries.reduce((sum, entry) => sum + entry.credit, 0)
  const debit = entries.reduce((sum, entry) => sum + entry.debit, 0)

  return (
    <>
      <PageHeading title="Ledger" subtitle={`Monthly account ledger · ${formatMonthLabel(month)}`} />
      <div className="filter-panel card compact"><TruckFilter trucks={allTrucks} trips={trips.filter((trip) => trip.date.startsWith(month))} value={truckFilter} onChange={setTruckFilter} query={truckQuery} onQuery={setTruckQuery} /></div>
      <div className="summary-strip">
        <div><span>Total Credit (Jama)</span><b className="positive">{formatPkr(credit)}</b></div>
        <div><span>Total Debit (Kharcha)</span><b className="negative">{formatPkr(debit)}</b></div>
        <div><span>Closing Balance</span><b><Money value={credit - debit} signed /></b></div>
      </div>
      <div className="card table-card">
        {rows.length === 0 ? <div className="empty compact"><div className="empty-icon"><WalletCards size={32} /></div><h3>Is mahine koi entry nahi</h3></div> : (
          <div className="table-scroll"><table className="ledger">
            <thead><tr><th>Date</th><th>Truck</th><th>Detail</th><th className="num">Credit</th><th className="num">Debit</th><th className="num">Balance</th></tr></thead>
            <tbody>{rows.map((row) => (
              <tr key={row.key}>
                <td data-label="Date">{row.date.endsWith('-99') ? 'Month end' : formatDate(row.date)}</td>
                <td data-label="Truck"><b>{row.truck}</b></td>
                <td data-label="Detail" className="detail">{row.detail}</td>
                <td data-label="Credit" className="num positive">{row.credit ? formatPkr(row.credit) : ''}</td>
                <td data-label="Debit" className="num negative">{row.debit ? formatPkr(row.debit) : ''}</td>
                <td data-label="Balance" className="num"><b><Money value={row.balance} signed /></b></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </>
  )
}

/* ---------- Reports ---------- */

function Reports({ trucks, trips, month }: { trucks: Truck[]; trips: Trip[]; month: string }) {
  const rows = trucks.map((truck) => ({ truck, totals: calculateMonthly(truck, trips.filter((trip) => trip.truckId === truck.id), month) }))
  const grand = rows.reduce((sum, { totals }) => ({
    fare: sum.fare + totals.fare, expenses: sum.expenses + totals.tripExpenses, salary: sum.salary + totals.salary, net: sum.net + totals.netProfit,
  }), { fare: 0, expenses: 0, salary: 0, net: 0 })

  const downloadCsv = () => {
    const header = ['Truck', 'Number', 'Trips', 'Fare', 'Diesel', 'Toll', 'Food', 'Challan', 'Commission', 'Repair', 'Other', 'Loss', 'Trip Expenses', 'Salary', 'Net Profit']
    const body = rows.map(({ truck, totals }) => [truck.name, truck.number, totals.tripCount, totals.fare, totals.diesel, totals.toll, totals.food, totals.challan, totals.commission, totals.repair, totals.other, totals.loss, totals.tripExpenses, totals.salary, totals.netProfit])
    body.push(['TOTAL', '', '', grand.fare, '', '', '', '', '', '', '', '', grand.expenses, grand.salary, grand.net])
    downloadFile(`truck-report-${month}.csv`, toCsv([header, ...body]), 'text/csv;charset=utf-8')
  }
  const downloadPdf = async () => {
    // loaded on demand so the PDF library does not slow down app start-up
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
    const doc = new jsPDF()
    doc.setFillColor(15, 118, 110); doc.rect(0, 0, 210, 30, 'F')
    doc.setTextColor(255, 255, 255); doc.setFontSize(17); doc.text('ALI BHAI GOODS & TRANSPORT', 14, 14)
    doc.setFontSize(11); doc.text(`Truck Hisab - Monthly Report (${formatMonthLabel(month)})`, 14, 23)
    const n = (value: number) => new Intl.NumberFormat('en-PK').format(value)
    autoTable(doc, {
      startY: 38,
      head: [['Truck', 'Number', 'Trips', 'Fare', 'Expenses', 'Salary', 'Net Profit']],
      body: rows.map(({ truck, totals }) => [truck.name, truck.number, totals.tripCount, n(totals.fare), n(totals.tripExpenses), n(totals.salary), n(totals.netProfit)]),
      foot: [['Total', '', '', n(grand.fare), n(grand.expenses), n(grand.salary), n(grand.net)]],
      headStyles: { fillColor: [15, 118, 110] }, footStyles: { fillColor: [240, 244, 248], textColor: [15, 23, 42] },
      columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' } },
    })
    doc.save(`truck-report-${month}.pdf`)
  }

  return (
    <>
      <PageHeading
        title="Monthly Reports" subtitle={formatMonthLabel(month)}
        actions={<><button className="btn secondary" onClick={downloadCsv} disabled={!rows.length}><FileSpreadsheet size={18} /> CSV</button><button className="btn secondary" onClick={() => window.print()} disabled={!rows.length}><Printer size={18} /> Print</button><button className="btn primary" onClick={() => void downloadPdf()} disabled={!rows.length}><Download size={18} /> PDF</button></>}
      />
      {rows.length === 0 ? <EmptyState icon={<BarChart3 size={40} />} title="Report ke liye koi truck nahi" /> : (
        <>
          <div className="summary-strip">
            <div><span>Total Fare</span><b>{formatPkr(grand.fare)}</b></div>
            <div><span>Expenses + Salary</span><b>{formatPkr(grand.expenses + grand.salary)}</b></div>
            <div><span>Net Profit</span><b><Money value={grand.net} signed /></b></div>
          </div>
          <div className="report-grid">{rows.map(({ truck, totals }) => (
            <div className="card report-card" key={truck.id}>
              <div className="report-title"><div className="truck-avatar"><TruckIcon size={22} /></div><div><h2>{truck.name}</h2><span className="plate">{truck.number}</span></div><span className="trip-pill">{totals.tripCount} trips</span></div>
              <div className="report-fare"><span>Fare / Income</span><b>{formatPkr(totals.fare)}</b></div>
              <div className="report-lines">{expenseFields.map((field) => <div key={field}><span>{fieldLabels[field]}</span><b>{formatPkr(totals[field])}</b></div>)}</div>
              <div className="report-lines totals"><div><span>Trip Expenses</span><b>{formatPkr(totals.tripExpenses)}</b></div><div><span>Monthly Salary</span><b>{formatPkr(totals.salary)}</b></div></div>
              <div className={totals.netProfit >= 0 ? 'report-net' : 'report-net loss'}><span>Net Profit</span><strong>{formatPkr(totals.netProfit)}</strong></div>
            </div>
          ))}</div>
        </>
      )}
    </>
  )
}

/* ---------- Settings ---------- */

function SettingsPage({ trucks, selectedTruckId, setSelectedTruckId, onUpdate, onDelete, onAddTruck, onNotify, onLogout }: {
  trucks: Truck[]; selectedTruckId: string; setSelectedTruckId: (id: string) => void
  onUpdate: (truck: Truck) => Promise<void>; onDelete: (truck: Truck) => void; onAddTruck: () => void
  onNotify: (text: string) => void; onLogout: () => void
}) {
  const truck = trucks.find((item) => item.id === selectedTruckId) ?? trucks[0]
  return (
    <>
      <PageHeading title="Settings" subtitle="Trucks, login account aur security" actions={<button className="btn secondary" onClick={onLogout}><LogOut size={16} /> Logout</button>} />
      <div className="settings-grid">
        <div>
          <h2 className="section-label"><TruckIcon size={16} /> Truck Settings</h2>
          {!truck ? <EmptyState icon={<Settings size={40} />} title="Koi truck nahi hai" action={<button className="btn primary" onClick={onAddTruck}><Plus size={18} /> Add Truck</button>} /> : <>
            <div className="card form-card">
              <label>Select Truck<select value={truck.id} onChange={(e) => setSelectedTruckId(e.target.value)}>{trucks.map((item) => <option key={item.id} value={item.id}>{item.name} — {item.number}</option>)}</select></label>
            </div>
            <TruckSettingsForm key={`${truck.id}-${truck.name}-${truck.number}-${truck.monthlySalary}`} truck={truck} onUpdate={onUpdate} onDelete={() => onDelete(truck)} />
          </>}
        </div>
        <div>
          <h2 className="section-label"><UserRound size={16} /> Account</h2>
          <AccountSettings onSaved={onNotify} />
        </div>
      </div>
    </>
  )
}

function TruckSettingsForm({ truck, onUpdate, onDelete }: { truck: Truck; onUpdate: (truck: Truck) => Promise<void>; onDelete: () => void }) {
  const [name, setName] = useState(truck.name)
  const [number, setNumber] = useState(truck.number)
  const [salary, setSalary] = useState(truck.monthlySalary ? String(truck.monthlySalary) : '')
  const dirty = name.trim() !== truck.name || number.trim().toUpperCase() !== truck.number || parseAmount(salary) !== truck.monthlySalary
  return (
    <form className="card form-card" onSubmit={(event) => { event.preventDefault(); if (name.trim() && number.trim()) void onUpdate({ ...truck, name: name.trim(), number: number.trim().toUpperCase(), monthlySalary: parseAmount(salary) }) }}>
      <label>Truck Name<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Truck Number<input required value={number} onChange={(e) => setNumber(e.target.value)} /></label>
      <label>Fixed Monthly Driver Salary<input type="number" inputMode="numeric" min="0" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="Rs 0" /></label>
      <div className="form-actions spread">
        <button type="button" className="btn danger" onClick={onDelete}><Trash2 size={16} /> Delete Truck</button>
        <button type="submit" className="btn primary" disabled={!dirty}>Save Settings</button>
      </div>
    </form>
  )
}

/* ---------- Backup ---------- */

function Backup({ trucks, trips, onRestored }: { trucks: Truck[]; trips: Trip[]; onRestored: () => Promise<void> }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const backup = async () => {
    const data = await exportDatabase()
    downloadFile(`truck-hisab-backup-${localDate()}.json`, JSON.stringify(data, null, 2), 'application/json')
  }
  const restore = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    if (!window.confirm('Pura backup restore karna hai? Existing data replace ho jayega.')) { input.value = ''; return }
    setBusy(true)
    try {
      let data: unknown
      try { data = JSON.parse(await file.text()) } catch { throw new Error('File sahi JSON nahi hai') }
      await importDatabase(data)
      await onRestored()
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Restore failed')
    } finally { input.value = ''; setBusy(false) }
  }
  const exportTrips = () => {
    const truckById = new Map(trucks.map((truck) => [truck.id, truck]))
    const header = ['Date', 'Truck', 'Truck Number', 'From', 'To', 'Fare', 'Diesel', 'Toll', 'Food', 'Challan', 'Commission', 'Repair', 'Other', 'Loss', 'Trip Expenses', 'Trip Profit', 'Notes']
    const body = [...trips].sort(byDate(false)).map((trip) => {
      const truck = truckById.get(trip.truckId)
      return [trip.date, truck?.name ?? '', truck?.number ?? '', trip.from, trip.to, trip.fare, trip.diesel, trip.toll, trip.food, trip.challan, trip.commission, trip.repair, trip.other, trip.loss, tripExpenses(trip), tripProfit(trip), trip.notes]
    })
    downloadFile(`truck-hisab-trips-${localDate()}.csv`, toCsv([header, ...body]), 'text/csv;charset=utf-8')
  }
  return (
    <>
      <PageHeading title="Backup & Restore" subtitle={`Data safe rakhein · ${trucks.length} trucks, ${trips.length} trips`} />
      <div className="backup-grid">
        <div className="card backup-card"><div className="backup-icon"><Download /></div><h2>JSON Backup</h2><p>Complete trucks aur trips ka backup download karein.</p><button className="btn primary" onClick={() => void backup()}>Download Backup</button></div>
        <div className="card backup-card"><div className="backup-icon amber"><Upload /></div><h2>JSON Restore</h2><p>Pehle se banaya backup restore karein. Mojooda data replace ho jayega.</p><input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void restore(e)} /><button className="btn secondary" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? 'Restoring...' : 'Choose Backup File'}</button></div>
        <div className="card backup-card"><div className="backup-icon blue"><FileSpreadsheet /></div><h2>CSV Trip Export</h2><p>Saari trips ko Excel/spreadsheet format mein export karein.</p><button className="btn secondary" disabled={!trips.length} onClick={exportTrips}>Export CSV</button></div>
      </div>
    </>
  )
}

/* ---------- Utils ---------- */

function csvValue(value: string | number) {
  const text = String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function toCsv(rows: (string | number)[][]) {
  // BOM so Excel opens Urdu / special characters correctly
  return '﻿' + rows.map((row) => row.map(csvValue).join(',')).join('\r\n')
}

function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url; link.download = name; link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default App

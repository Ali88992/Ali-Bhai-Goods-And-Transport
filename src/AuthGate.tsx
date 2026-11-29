import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Check, Copy, Eye, EyeOff, KeyRound, Loader2, LockKeyhole, LogIn, MessageCircle, ShieldCheck, UserRound } from 'lucide-react'
import {
  checkLogin, cryptoAvailable, currentUsername, endSession, getDeviceId, hasAccount, isLoggedIn,
  saveLicense, savedLicense, setAccount, startSession, verifyLicense,
} from './security'

type Stage = 'checking' | 'license' | 'setup' | 'login' | 'ready' | 'unsupported'

/** Order on every launch: valid device license → account (first time) → login → app. */
export default function AuthGate({ children }: { children: (logout: () => void) => ReactNode }) {
  const [stage, setStage] = useState<Stage>(() => (cryptoAvailable() ? 'checking' : 'unsupported'))
  const [deviceId, setDeviceId] = useState('')

  useEffect(() => {
    if (!cryptoAvailable()) return
    let active = true
    void (async () => {
      const id = await getDeviceId()
      const licensed = await verifyLicense(id, savedLicense())
      if (!active) return
      setDeviceId(id)
      setStage(!licensed ? 'license' : !hasAccount() ? 'setup' : isLoggedIn() ? 'ready' : 'login')
    })()
    return () => { active = false }
  }, [])

  const logout = () => { endSession(); setStage('login') }

  if (stage === 'ready') return <>{children(logout)}</>
  if (stage === 'checking') return <div className="auth-screen" aria-busy="true" />
  return (
    <div className="auth-screen">
      <div className="ob-aurora" aria-hidden><i /><i /><i /></div>
      <div className="auth-card" key={stage}>
        <div className="auth-logo"><img src="/app-logo.svg" alt="" width="64" height="64" /></div>
        <p className="auth-brand">ALI BHAI GOODS &amp; TRANSPORT</p>
        {stage === 'unsupported' && <p className="auth-error">Ye browser secure (https/localhost) nahi hai, is liye license check nahi ho sakta. App ko localhost ya mobile app mein kholein.</p>}
        {stage === 'license' && <LicenseForm deviceId={deviceId} onDone={() => setStage(hasAccount() ? 'login' : 'setup')} />}
        {stage === 'setup' && <AccountForm onDone={() => { startSession(); setStage('ready') }} />}
        {stage === 'login' && <LoginForm deviceId={deviceId} onDone={() => { startSession(); setStage('ready') }} onReset={() => setStage('setup')} />}
      </div>
    </div>
  )
}

function DeviceIdBox({ deviceId }: { deviceId: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(deviceId); setCopied(true); window.setTimeout(() => setCopied(false), 1800) } catch { window.prompt('Device ID copy karein:', deviceId) }
  }
  const message = encodeURIComponent(`Truck Hisab license chahiye.\nDevice ID: ${deviceId}`)
  return (
    <div className="device-box">
      <span>Is device ki ID</span>
      <strong>{deviceId}</strong>
      <div className="device-actions">
        <button type="button" className="btn secondary" onClick={() => void copy()}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Copied' : 'Copy ID'}</button>
        <a className="btn secondary" href={`https://wa.me/?text=${message}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a>
      </div>
    </div>
  )
}

function LicenseForm({ deviceId, onDone }: { deviceId: string; onDone: () => void }) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true); setError('')
    if (await verifyLicense(deviceId, key)) { saveLicense(key); onDone() } else setError('Ye license key is device ke liye sahi nahi hai.')
    setBusy(false)
  }
  return (
    <form onSubmit={(e) => void submit(e)} className="auth-form">
      <div className="auth-head"><span className="auth-icon"><ShieldCheck size={22} /></span><div><h1>License Activate karein</h1><p>Har device ke liye alag license. Device ID bhej kar license key hasil karein.</p></div></div>
      <DeviceIdBox deviceId={deviceId} />
      <label>License Key<textarea rows={3} value={key} onChange={(e) => setKey(e.target.value)} placeholder="Yahan license key paste karein" spellCheck={false} autoCapitalize="off" autoCorrect="off" required /></label>
      {error && <p className="auth-error">{error}</p>}
      <button className="btn primary block" disabled={busy || !key.trim()}>{busy ? <Loader2 size={18} className="spin" /> : <KeyRound size={18} />} Activate</button>
    </form>
  )
}

function PasswordInput({ value, onChange, placeholder, autoComplete }: { value: string; onChange: (value: string) => void; placeholder?: string; autoComplete: string }) {
  const [show, setShow] = useState(false)
  return (
    <span className="pass-box">
      <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} required />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Password chhupayein' : 'Password dikhayein'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
    </span>
  )
}

function validate(username: string, password: string, confirm: string) {
  if (username.trim().length < 3) return 'Username kam az kam 3 huroof ka ho.'
  if (password.length < 4) return 'Password kam az kam 4 huroof ka ho.'
  if (password !== confirm) return 'Dono password ek jaise nahi hain.'
  return ''
}

function AccountForm({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState(currentUsername() || 'admin')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const problem = validate(username, password, confirm)
    if (problem) { setError(problem); return }
    await setAccount(username, password)
    onDone()
  }
  return (
    <form onSubmit={(e) => void submit(e)} className="auth-form">
      <div className="auth-head"><span className="auth-icon"><UserRound size={22} /></span><div><h1>Account banayein</h1><p>Har dafa app kholne par ye username aur password poocha jayega.</p></div></div>
      <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="off" required /></label>
      <label>Password<PasswordInput value={password} onChange={setPassword} autoComplete="new-password" /></label>
      <label>Password dobara<PasswordInput value={confirm} onChange={setConfirm} autoComplete="new-password" /></label>
      {error && <p className="auth-error">{error}</p>}
      <button className="btn primary block"><Check size={18} /> Save &amp; Continue</button>
    </form>
  )
}

function LoginForm({ deviceId, onDone, onReset }: { deviceId: string; onDone: () => void; onReset: () => void }) {
  const [username, setUsername] = useState(currentUsername())
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [license, setLicense] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true); setError('')
    if (forgot) {
      if (await verifyLicense(deviceId, license)) onReset()
      else setError('License key sahi nahi hai.')
    } else if (await checkLogin(username, password)) onDone()
    else { setError('Username ya password ghalat hai.'); setPassword('') }
    setBusy(false)
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="auth-form">
      <div className="auth-head"><span className="auth-icon"><LockKeyhole size={22} /></span><div><h1>{forgot ? 'Password reset' : 'Login'}</h1><p>{forgot ? 'Is device ki license key daal kar naya password banayein. Data mehfooz rahega.' : 'Khush aamdeed! Apna username aur password daalein.'}</p></div></div>
      {forgot ? (
        <label>License Key<textarea rows={3} value={license} onChange={(e) => setLicense(e.target.value)} spellCheck={false} autoCapitalize="off" required /></label>
      ) : <>
        <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="off" required /></label>
        <label>Password<PasswordInput value={password} onChange={setPassword} autoComplete="current-password" /></label>
      </>}
      {error && <p className="auth-error">{error}</p>}
      <button className="btn primary block" disabled={busy}>{busy ? <Loader2 size={18} className="spin" /> : forgot ? <KeyRound size={18} /> : <LogIn size={18} />} {forgot ? 'Reset karein' : 'Login'}</button>
      <button type="button" className="auth-link" onClick={() => { setForgot(!forgot); setError('') }}>{forgot ? '← Wapas login' : 'Password bhool gaye?'}</button>
    </form>
  )
}

/** Settings card: change username and password (current password required). */
export function AccountSettings({ onSaved }: { onSaved: (text: string) => void }) {
  const [current, setCurrent] = useState('')
  const [username, setUsername] = useState(currentUsername())
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const nextPassword = password || current
    const problem = validate(username, nextPassword, password ? confirm : current)
    if (problem) { setError(problem); return }
    setBusy(true)
    if (!(await checkLogin(currentUsername(), current))) { setError('Purana password ghalat hai.'); setBusy(false); return }
    await setAccount(username, nextPassword)
    setBusy(false); setCurrent(''); setPassword(''); setConfirm('')
    onSaved('Username / password update ho gaya')
  }

  return (
    <form className="card form-card" onSubmit={(e) => void submit(e)}>
      <div className="auth-head small"><span className="auth-icon"><LockKeyhole size={18} /></span><div><h2>Login Account</h2><p>Username ya password badlein. Password khali chhorein to wahi rahega.</p></div></div>
      <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="off" required /></label>
      <label>Purana password<PasswordInput value={current} onChange={setCurrent} autoComplete="current-password" /></label>
      <div className="two-col">
        <label>Naya password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="Optional" /></label>
        <label>Naya password dobara<input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Optional" /></label>
      </div>
      {error && <p className="auth-error">{error}</p>}
      <div className="form-actions"><button className="btn primary" disabled={busy || !current}>{busy ? <Loader2 size={18} className="spin" /> : <Check size={18} />} Save Account</button></div>
    </form>
  )
}

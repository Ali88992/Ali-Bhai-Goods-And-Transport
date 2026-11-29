import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BarChart3, Check, DatabaseBackup, FileText, MapPin, Plus, ShieldCheck, Sparkles, Truck, X } from 'lucide-react'
import TruckScene from './TruckScene'
import { markOnboardingSeen } from './onboardingStorage'

interface Slide { tag: string; title: string; urdu: string; text: string; art: ReactNode; points: string[] }

const slides: Slide[] = [
  {
    tag: 'Khush Amdeed', title: 'Truck Hisab', urdu: 'علی بھائی گڈز اینڈ ٹرانسپورٹ',
    text: 'Apne trucks ka roz ka hisab, kharcha aur munafa, sab ek jagah. Internet ke baghair bhi chalta hai.',
    art: <div className="ob-art ob-scene"><TruckScene /></div>,
    points: ['Offline data, sirf aapke phone mein', 'Har truck ka alag khata', 'Mahane ki report ek click mein'],
  },
  {
    tag: 'Step 1', title: 'Truck Add Karein', urdu: 'پہلے اپنا ٹرک شامل کریں',
    text: 'Truck ka naam, number plate aur driver ki fixed monthly salary likhein. Salary har mahine khud hisab mein lag jati hai.',
    art: (
      <div className="ob-art ob-truck-card">
        <div className="ob-card">
          <div className="ob-card-head"><span className="ob-avatar"><Truck size={22} /></span><div><b>Hino 1</b><span className="ob-plate">LES-1234</span></div></div>
          <div className="ob-field"><span>Driver Salary</span><b>Rs 35,000</b></div>
          <div className="ob-btn"><Plus size={14} /> Save Truck</div>
        </div>
        <span className="ob-cursor" />
      </div>
    ),
    points: ['Sidebar > Add Truck', 'Number plate CAPITAL mein save hoti hai', 'Baad mein Settings se badal sakte hain'],
  },
  {
    tag: 'Step 2', title: 'Har Trip Likhein', urdu: 'کہاں سے، کہاں تک اور کتنا خرچہ',
    text: 'From aur To city chunein (Pakistan ke hazaron shehr), phir kiraya aur diesel, toll, khana jaise kharche likhein. Profit foran nazar aata hai.',
    art: (
      <div className="ob-art ob-route">
        <svg viewBox="0 0 320 170" aria-hidden>
          <path id="ob-route-path" className="ob-route-line" d="M40 130 C 110 20, 200 160, 280 40" fill="none" />
          <circle className="ob-route-dot" r="7"><animateMotion dur="3s" repeatCount="indefinite" rotate="auto"><mpath href="#ob-route-path" /></animateMotion></circle>
        </svg>
        <span className="ob-pin a"><MapPin size={18} /> Lahore</span>
        <span className="ob-pin b"><MapPin size={18} /> Karachi</span>
        <div className="ob-chip">Profit <b>+ Rs 64,000</b></div>
      </div>
    ),
    points: ['"Save & Add Another" se jaldi entries', 'Khali khana = 0', 'Edit / Delete Trip History se'],
  },
  {
    tag: 'Step 3', title: 'Munafa Dekhein', urdu: 'ماہانہ نفع اور نقصان',
    text: 'Dashboard par har truck ka income, kharcha, salary aur net profit. Ledger mein jama, kharch aur balance ka pura khata.',
    art: (
      <div className="ob-art ob-bars">
        {[46, 70, 38, 88, 62, 100].map((h, i) => <span key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }} />)}
        <div className="ob-chip top"><BarChart3 size={14} /> Net Profit <b>Rs 2.4 Lac</b></div>
      </div>
    ),
    points: ['Upar month badal kar purana hisab', 'Chart mein blue = profit, orange = nuqsan', 'Ledger mein running balance'],
  },
  {
    tag: 'Step 4', title: 'Report & Backup', urdu: 'رپورٹ اور ڈیٹا محفوظ رکھیں',
    text: 'PDF ya Excel (CSV) report download karein. Backup file banate rahein, taake phone badalne par bhi data mehfooz rahe.',
    art: (
      <div className="ob-art ob-docs">
        <div className="ob-doc d1"><FileText size={26} /><b>PDF</b></div>
        <div className="ob-doc d2"><FileText size={26} /><b>CSV</b></div>
        <div className="ob-doc d3"><DatabaseBackup size={26} /><b>Backup</b></div>
        <div className="ob-shield"><ShieldCheck size={34} /></div>
      </div>
    ),
    points: ['Monthly Reports > PDF / CSV / Print', 'Backup & Restore > Download Backup', 'Tutorial dobara: sidebar mein "App Tutorial"'],
  },
]

export default function Onboarding({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const [leaving, setLeaving] = useState(false)
  const touchX = useRef<number | null>(null)
  const last = index === slides.length - 1
  const slide = slides[index]

  const finish = () => {
    markOnboardingSeen()
    setLeaving(true)
    window.setTimeout(onClose, 380)
  }
  const go = (next: number) => {
    if (next < 0 || next >= slides.length) return
    setDir(next > index ? 1 : -1)
    setIndex(next)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') { if (last) finish(); else go(index + 1) }
      else if (event.key === 'ArrowLeft') go(index - 1)
      else if (event.key === 'Escape') finish()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div
      className={leaving ? 'onboarding leaving' : 'onboarding'}
      role="dialog" aria-modal="true" aria-label="App tutorial"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (dx < -50) { if (last) finish(); else go(index + 1) } else if (dx > 50) go(index - 1)
        touchX.current = null
      }}
    >
      <div className="ob-aurora" aria-hidden><i /><i /><i /></div>
      <div className="ob-panel">
        <div className="ob-top">
          <div className="ob-progress">{slides.map((_, i) => <span key={i} className={i < index ? 'done' : i === index ? 'active' : ''}><i /></span>)}</div>
          <button className="ob-skip" onClick={finish}>Skip <X size={15} /></button>
        </div>

        <div className={`ob-slide ${dir === 1 ? 'from-right' : 'from-left'}`} key={index}>
          <div className="ob-visual">{slide.art}</div>
          <div className="ob-copy">
            <span className="ob-tag"><Sparkles size={13} /> {slide.tag}</span>
            <h2>{slide.title}</h2>
            <p className="ob-urdu urdu">{slide.urdu}</p>
            <p className="ob-text">{slide.text}</p>
            <ul className="ob-points">{slide.points.map((point, i) => <li key={point} style={{ animationDelay: `${0.25 + i * 0.1}s` }}><Check size={14} /> {point}</li>)}</ul>
          </div>
        </div>

        <div className="ob-actions">
          <button className="btn ghost" onClick={() => go(index - 1)} disabled={index === 0}><ArrowLeft size={17} /> Back</button>
          <span className="ob-count">{index + 1} / {slides.length}</span>
          {last
            ? <button className="btn gold" onClick={finish}>Shuru Karein <ArrowRight size={17} /></button>
            : <button className="btn primary" onClick={() => go(index + 1)}>Next <ArrowRight size={17} /></button>}
        </div>
      </div>
    </div>
  )
}

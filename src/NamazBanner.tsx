import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, MoonStar } from 'lucide-react'

interface Reminder { kind: 'آیت' | 'حدیث'; arabic: string; urdu: string; roman: string; ref: string }

/** Quran ayaat and sahih ahadith about establishing salah, with Urdu translation. */
const reminders: Reminder[] = [
  {
    kind: 'آیت',
    arabic: 'وَأَقِمِ الصَّلَاةَ ۖ إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ',
    urdu: 'اور نماز قائم کرو، بے شک نماز بے حیائی اور برے کاموں سے روکتی ہے۔',
    roman: 'Aur namaz qaim karo, beshak namaz behayai aur buri baaton se rokti hai.',
    ref: 'سورۃ العنکبوت ۲۹:۴۵',
  },
  {
    kind: 'حدیث',
    arabic: 'إِنَّ أَوَّلَ مَا يُحَاسَبُ بِهِ الْعَبْدُ يَوْمَ الْقِيَامَةِ مِنْ عَمَلِهِ صَلَاتُهُ',
    urdu: 'قیامت کے دن بندے کے اعمال میں سب سے پہلے اس کی نماز کا حساب ہوگا۔',
    roman: 'Qayamat ke din bande ke amaal mein sab se pehle namaz ka hisab hoga.',
    ref: 'جامع ترمذی، حدیث ۴۱۳',
  },
  {
    kind: 'حدیث',
    arabic: 'أَيُّ الْعَمَلِ أَحَبُّ إِلَى اللَّهِ؟ قَالَ: الصَّلَاةُ عَلَى وَقْتِهَا',
    urdu: 'اللہ کو کون سا عمل سب سے زیادہ محبوب ہے؟ فرمایا: نماز کو اس کے وقت پر پڑھنا۔',
    roman: 'Allah ko sab se pyara amal: namaz ko us ke waqt par parhna.',
    ref: 'صحیح بخاری، حدیث ۵۲۷',
  },
  {
    kind: 'حدیث',
    arabic: 'إِنَّ بَيْنَ الرَّجُلِ وَبَيْنَ الشِّرْكِ وَالْكُفْرِ تَرْكَ الصَّلَاةِ',
    urdu: 'آدمی اور شرک و کفر کے درمیان فرق نماز کا چھوڑ دینا ہے۔',
    roman: 'Aadmi aur shirk o kufr ke darmiyan farq namaz chhor dena hai.',
    ref: 'صحیح مسلم، حدیث ۸۲',
  },
  {
    kind: 'آیت',
    arabic: 'وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ وَارْكَعُوا مَعَ الرَّاكِعِينَ',
    urdu: 'اور نماز قائم کرو اور زکوٰۃ ادا کرو اور رکوع کرنے والوں کے ساتھ رکوع کرو۔',
    roman: 'Aur namaz qaim karo, zakat do aur ruku karne walon ke sath ruku karo.',
    ref: 'سورۃ البقرہ ۲:۴۳',
  },
]

const COLLAPSE_KEY = 'truckhisab.namaz.collapsed'
const ROTATE_MS = 10000

export default function NamazBanner() {
  const [index, setIndex] = useState(() => new Date().getDate() % reminders.length)
  const [paused, setPaused] = useState(false)
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem(COLLAPSE_KEY) === '1' } catch { return false } })

  // One timer per reminder: restarts after every change (auto or manual), so the progress bar stays in sync.
  // Pausing only happens for a real mouse hover — on phones a tap never "un-hovers", which used to stop rotation forever.
  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % reminders.length), ROTATE_MS)
    return () => window.clearTimeout(timer)
  }, [paused, index])

  const toggle = () => {
    setCollapsed((value) => {
      try { localStorage.setItem(COLLAPSE_KEY, value ? '0' : '1') } catch { /* ignore */ }
      return !value
    })
  }
  const touchX = useRef<number | null>(null)
  const r = reminders[index]
  const step = (delta: number) => setIndex((i) => (i + delta + reminders.length) % reminders.length)

  return (
    <section className={collapsed ? 'namaz collapsed' : 'namaz'} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPaused(true) }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setPaused(false) }} aria-label="Namaz reminder"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        const start = touchX.current; touchX.current = null
        if (start === null) return
        const dx = e.changedTouches[0].clientX - start
        if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1)
      }}>
      <div className="namaz-badge"><MoonStar size={16} /><span className="urdu">نماز قائم کرو</span></div>
      {collapsed ? (
        <p className="namaz-mini urdu" key={index}>{r.urdu}</p>
      ) : (
        <div className="namaz-body" key={index}>
          <p className="namaz-arabic" lang="ar" dir="rtl">{r.arabic}</p>
          <p className="namaz-urdu urdu" lang="ur">{r.urdu}</p>
          <p className="namaz-roman">{r.roman}</p>
          <span className="namaz-ref urdu"><b>{r.kind}</b> · {r.ref}</span>
        </div>
      )}
      <div className="namaz-controls">
        {!collapsed && <>
          <button onClick={() => step(-1)} aria-label="Previous"><ChevronLeft size={16} /></button>
          <span className="namaz-dots">{reminders.map((_, i) => <i key={i} className={i === index ? 'on' : ''} />)}</span>
          <button onClick={() => step(1)} aria-label="Next"><ChevronRight size={16} /></button>
        </>}
        <button onClick={toggle} aria-label={collapsed ? 'Expand' : 'Collapse'} className={collapsed ? 'namaz-toggle flip' : 'namaz-toggle'}><ChevronDown size={16} /></button>
      </div>
      {!paused && <span className="namaz-progress" key={`p-${index}`} aria-hidden />}
    </section>
  )
}

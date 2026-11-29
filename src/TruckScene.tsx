import { useId } from 'react'

/** Periodic ridge path so a 1600px-wide copy can scroll seamlessly by 800px. */
function ridge(base: number, amp: number, k: [number, number, number], phase: number) {
  const pts: string[] = []
  for (let x = 0; x <= 1600; x += 20) {
    const t = (x / 800) * Math.PI * 2
    const y = base - amp * (0.55 + 0.25 * Math.sin(t * k[0] + phase) + 0.15 * Math.sin(t * k[1] + phase * 2) + 0.05 * Math.sin(t * k[2]))
    pts.push(`${x},${y.toFixed(1)}`)
  }
  return `M0,280 L${pts.join(' L')} L1600,280 Z`
}

// deterministic pseudo random
const rand = (seed: number) => { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x) }

const buildings = Array.from({ length: 22 }, (_, i) => {
  const w = 22 + Math.round(rand(i) * 26)
  const h = 28 + Math.round(rand(i + 50) * 62)
  return { x: Math.round((i / 22) * 800), w, h }
})
const stars = Array.from({ length: 28 }, (_, i) => ({ x: Math.round(rand(i + 7) * 800), y: Math.round(rand(i + 99) * 110) + 6, r: rand(i + 3) > 0.8 ? 1.6 : 1, d: (rand(i + 11) * 3).toFixed(2) }))

export default function TruckScene({ className = '', label = 'ALI BHAI GOODS' }: { className?: string; label?: string }) {
  const id = useId().replace(/:/g, '')
  const g = (name: string) => `${name}-${id}`
  return (
    <svg className={`truck-scene ${className}`} viewBox="0 0 800 280" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Truck driving on a highway">
      <defs>
        <linearGradient id={g('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050916" />
          <stop offset=".5" stopColor="#14203f" />
          <stop offset=".78" stopColor="#4a2f5e" />
          <stop offset="1" stopColor="#e9963f" />
        </linearGradient>
        <radialGradient id={g('sun')}>
          <stop offset="0" stopColor="#ffe8a3" />
          <stop offset=".45" stopColor="#f8b54a" />
          <stop offset="1" stopColor="#f8b54a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g('box')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fcd877" />
          <stop offset=".5" stopColor="#f2b53a" />
          <stop offset="1" stopColor="#c98512" />
        </linearGradient>
        <linearGradient id={g('cab')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
        <linearGradient id={g('beam')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff6c9" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff6c9" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={g('road')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2234" />
          <stop offset="1" stopColor="#0a0e18" />
        </linearGradient>
      </defs>

      <rect width="800" height="280" fill={`url(#${g('sky')})`} />
      <g className="ts-stars">{stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" style={{ animationDelay: `${s.d}s` }} />)}</g>
      <circle className="ts-sun" cx="560" cy="205" r="90" fill={`url(#${g('sun')})`} />

      <g className="ts-scroll ts-slow"><path d={ridge(215, 95, [2, 5, 9], 0.6)} fill="#2a2147" opacity=".9" /></g>
      <g className="ts-scroll ts-mid"><path d={ridge(220, 60, [3, 7, 11], 2.1)} fill="#1c1a38" /></g>

      <g className="ts-scroll ts-city">
        {[0, 800].map((offset) => buildings.map((b, i) => (
          <g key={`${offset}-${i}`}>
            <rect x={b.x + offset} y={222 - b.h} width={b.w} height={b.h} fill="#11142a" />
            {Array.from({ length: Math.floor(b.h / 12) }, (_, row) => (
              <rect key={row} className={rand(i * 13 + row) > 0.55 ? 'ts-win on' : 'ts-win'} x={b.x + offset + 5} y={222 - b.h + 6 + row * 12} width={b.w - 10} height="3" rx="1" style={{ animationDelay: `${(rand(row + i) * 4).toFixed(2)}s` }} />
            ))}
          </g>
        )))}
      </g>

      <rect y="220" width="800" height="60" fill={`url(#${g('road')})`} />
      <rect y="220" width="800" height="2" fill="#f2b53a" opacity=".55" />
      <line className="ts-dash" x1="-60" x2="860" y1="256" y2="256" stroke="#e5e7eb" strokeOpacity=".55" strokeWidth="3" strokeDasharray="34 26" />

      <g className="ts-scroll ts-fast">
        {[60, 260, 460, 660, 860, 1060, 1260, 1460].map((x) => (
          <g key={x}>
            <rect x={x} y="150" width="3" height="72" fill="#2a3248" />
            <rect x={x - 14} y="150" width="18" height="3" rx="1.5" fill="#2a3248" />
            <circle className="ts-lamp" cx={x - 13} cy="155" r="3.4" fill="#ffd98a" />
          </g>
        ))}
      </g>

      <g className="ts-truck" transform="translate(240 128)">
        <ellipse cx="150" cy="124" rx="170" ry="7" fill="#000" opacity=".45" />
        <polygon className="ts-beam" points="318,74 470,46 470,112" fill={`url(#${g('beam')})`} />
        <g className="ts-body">
          <rect x="0" y="0" width="226" height="88" rx="7" fill={`url(#${g('box')})`} />
          <rect x="0" y="0" width="226" height="88" rx="7" fill="none" stroke="#7a4f06" strokeOpacity=".35" />
          {[38, 76, 114, 152, 190].map((x) => <rect key={x} x={x} y="6" width="2" height="76" fill="#7a4f06" opacity=".18" />)}
          <text x="113" y="46" textAnchor="middle" fontSize="17" fontWeight="800" fill="#3a2603" letterSpacing="1.5" fontFamily="Segoe UI, Arial, sans-serif">{label}</text>
          <text x="113" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5a3a06" letterSpacing="3" fontFamily="Segoe UI, Arial, sans-serif">&amp; TRANSPORT</text>
          <path d="M232 22 h44 q10 0 16 9 l22 30 q4 6 4 13 v20 h-86 z" fill={`url(#${g('cab')})`} />
          <path d="M246 30 h28 q6 0 10 6 l14 20 h-52 z" fill="#0b1626" opacity=".85" />
          <path d="M250 33 h20 l-10 18 h-10 z" fill="#fff" opacity=".18" />
          <rect x="228" y="92" width="92" height="8" rx="2" fill="#0f172a" />
          <rect x="0" y="88" width="232" height="10" rx="2" fill="#0f172a" />
          <circle cx="314" cy="80" r="4" fill="#fff6c9" />
          <rect x="222" y="-8" width="6" height="32" rx="2" fill="#475569" />
        </g>
        <g className="ts-smoke">
          <circle cx="225" cy="-12" r="6" fill="#cbd5e1" />
          <circle cx="225" cy="-12" r="6" fill="#cbd5e1" />
          <circle cx="225" cy="-12" r="6" fill="#cbd5e1" />
        </g>
        {[42, 92, 270].map((cx) => (
          <g key={cx} transform={`translate(${cx} 104)`}>
            <circle r="18" fill="#0b0f19" />
            <circle r="18" fill="none" stroke="#334155" strokeWidth="2" />
            <g className="ts-wheel">
              <circle r="8" fill="#94a3b8" />
              {[0, 60, 120].map((a) => <rect key={a} x="-1.3" y="-8" width="2.6" height="16" fill="#334155" transform={`rotate(${a})`} />)}
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
}

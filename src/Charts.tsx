import { useLayoutEffect, useRef, useState } from 'react'
import { formatPkr } from './calculations'

export interface MonthPoint { month: string; label: string; income: number; expenses: number; net: number }

const compact = (value: number) => {
  const abs = Math.abs(value)
  const sign = value < 0 ? '−' : ''
  if (abs >= 1e7) return `${sign}${(abs / 1e7).toFixed(1)} Cr`
  if (abs >= 1e5) return `${sign}${(abs / 1e5).toFixed(1)} Lac`
  if (abs >= 1e3) return `${sign}${Math.round(abs / 1e3)}k`
  return `${sign}${abs}`
}

/** Net profit per month — one series, diverging around zero (blue = profit, orange = loss, plus above/below baseline). */
export function ProfitTrend({ points, activeMonth, onSelect }: { points: MonthPoint[]; activeMonth: string; onSelect: (month: string) => void }) {
  const [hover, setHover] = useState<number | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(560)
  // Draw at the real pixel width so axis text stays readable on phones
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const update = () => setW(Math.max(280, Math.round(box.clientWidth)))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  const H = W < 420 ? 200 : 230, padL = 46, padR = 8, padT = 20, padB = 30
  const max = Math.max(1, ...points.map((p) => p.net))
  const min = Math.min(0, ...points.map((p) => p.net))
  const span = max - min || 1
  const y = (v: number) => padT + ((max - v) / span) * (H - padT - padB)
  const zero = y(0)
  const slot = (W - padL - padR) / points.length
  const barW = Math.min(46, slot * 0.56)
  const ticks = [max, (max + min) / 2, min].filter((v, i, all) => all.indexOf(v) === i)
  const tip = hover !== null ? points[hover] : null

  return (
    <div className="chart" ref={boxRef} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Net profit, last ${points.length} months: ${points.map((p) => `${p.label} ${formatPkr(p.net)}`).join(', ')}`}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} className="chart-gridline" />
            <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="chart-axis">{compact(Math.round(v))}</text>
          </g>
        ))}
        <line x1={padL} x2={W - padR} y1={zero} y2={zero} className="chart-zero" />
        {points.map((p, i) => {
          const cx = padL + slot * i + slot / 2
          const top = Math.min(y(p.net), zero)
          const h = Math.max(2, Math.abs(y(p.net) - zero))
          const positive = p.net >= 0
          const r = Math.min(4, h / 2)
          const x = cx - barW / 2
          // 4px rounded data-end, square at the baseline
          const d = positive
            ? `M${x},${zero} V${top + r} Q${x},${top} ${x + r},${top} H${x + barW - r} Q${x + barW},${top} ${x + barW},${top + r} V${zero} Z`
            : `M${x},${zero} V${zero + h - r} Q${x},${zero + h} ${x + r},${zero + h} H${x + barW - r} Q${x + barW},${zero + h} ${x + barW},${zero + h - r} V${zero} Z`
          const active = p.month === activeMonth
          return (
            <g key={p.month} className={`chart-bar ${positive ? 'pos' : 'neg'}${active ? ' active' : ''}${hover !== null && hover !== i ? ' dim' : ''}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <path d={d} className="chart-mark" style={{ transformOrigin: `${cx}px ${zero}px` }} />
              <rect
                x={padL + slot * i} y={padT} width={slot} height={H - padT - padB} fill="transparent"
                tabIndex={0} role="button" aria-label={`${p.label}: ${formatPkr(p.net)}`}
                onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                onClick={() => onSelect(p.month)} onKeyDown={(e) => { if (e.key === 'Enter') onSelect(p.month) }}
              />
              <text x={cx} y={H - 10} textAnchor="middle" className={active ? 'chart-axis strong' : 'chart-axis'}>{p.label}</text>
              {active && <text x={cx} y={positive ? top - 6 : zero + h + 14} textAnchor="middle" className="chart-label">{compact(p.net)}</text>}
            </g>
          )
        })}
      </svg>
      {tip && hover !== null && (
        <div className="chart-tip" style={{ left: `${Math.min(80, Math.max(20, ((padL + slot * hover + slot / 2) / W) * 100))}%` }}>
          <span className="chart-tip-title">{tip.label}</span>
          <div><i className={tip.net >= 0 ? 'key pos' : 'key neg'} /><b>{formatPkr(tip.net)}</b> Net</div>
          <div className="muted">{formatPkr(tip.income)} income · {formatPkr(tip.expenses)} kharcha</div>
        </div>
      )}
    </div>
  )
}

/** Net profit per truck for the selected month, direct-labelled horizontal bars. */
export function TruckBars({ rows, onSelect }: { rows: { id: string; name: string; net: number }[]; onSelect: (id: string) => void }) {
  const maxAbs = Math.max(1, ...rows.map((row) => Math.abs(row.net)))
  const hasNeg = rows.some((row) => row.net < 0)
  return (
    <div className="hbars">
      {rows.map((row, i) => {
        const pct = (Math.abs(row.net) / maxAbs) * (hasNeg ? 50 : 100)
        return (
          <button key={row.id} className="hbar-row" onClick={() => onSelect(row.id)} title={`${row.name}: ${formatPkr(row.net)}`}>
            <span className="hbar-name">{row.name}</span>
            <span className={hasNeg ? 'hbar-track split' : 'hbar-track'}>
              <i
                className={row.net >= 0 ? 'pos' : 'neg'}
                style={{ width: `${pct}%`, left: hasNeg ? (row.net >= 0 ? '50%' : `${50 - pct}%`) : 0, animationDelay: `${i * 0.08}s` }}
              />
            </span>
            <span className="hbar-value">{formatPkr(row.net)}</span>
          </button>
        )
      })}
    </div>
  )
}

import { useId, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronDown,
  ArrowRight,
  CreditCard,
  MousePointerClick,
  ShoppingBag,
  Wallet,
} from 'lucide-react'
import {
  aggregate,
  compact,
  date,
  days,
  format,
  metrics,
  num,
  rate,
  revenue,
  shortChannels,
  colors,
  won,
  type Order,
  type Range,
} from './data'

type Summary = ReturnType<typeof aggregate>
type Props = {
  current: Summary
  before: Summary
  range: Range
  metric: number
  pick: (n: number) => void
}
const hues = ['#346bfa', '#8563eb', '#14af95', '#f79232']
const symbols = [Wallet, ShoppingBag, CreditCard, MousePointerClick]
const explanations = [
  '취소 건을 제외한 주문 금액의 합계',
  '취소되지 않은 주문의 총 건수',
  '총 매출 ÷ 주문 수',
  '주문 수 ÷ 방문 수 × 100',
]

// Flat tangents at local extrema avoid introducing artificial peaks.
function curve(values: number[], w: number, h: number, max: number, min = 0) {
  if (values.length === 1) return curve([values[0], values[0]], w, h, max, min)
  const step = w / (values.length - 1)
  const y = values.map((v) => h - ((v - min) * h) / (max - min || 1))
  const slopes = y.map((v, i) => {
    const l = v - y[i - 1],
      r = y[i + 1] - v
    return l * r > 0 ? (2 * l * r) / (l + r) : 0
  })
  return y.reduce(
    (path, v, i) =>
      i === 0
        ? 'M0 ' + v
        : path +
          ' C' +
          [
            (i - 2 / 3) * step,
            y[i - 1] + slopes[i - 1] / 3,
            (i - 1 / 3) * step,
            v - slopes[i] / 3,
            i * step,
            v,
          ].join(' '),
    '',
  )
}
function Spark({ data, hue }: { data: number[]; hue: string }) {
  const id = useId()
  if (data.length < 2) return null
  const points =
    data.length <= 16 ? data : data.flatMap((v, i) => (i % 2 ? [] : [(v + (data[i + 1] ?? v)) / 2]))
  const d = curve(points, 100, 35, Math.max(...points), Math.min(...points))
  return (
    <svg className="spark" viewBox="0 -2 100 47" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={hue} stopOpacity=".2" />
          <stop offset="1" stopColor={hue} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + ' L100 45H0Z'} fill={'url(#' + id + ')'} />
      <path d={d} stroke={hue} fill="none" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
export function Indicators({ current, before, metric, pick, range }: Props) {
  return (
    <section className="metrics" aria-label="주요 지표">
      {metrics.map((label, i) => {
        const Icon = symbols[i],
          delta = rate(current.numbers[i], before.numbers[i])
        return (
          <button
            className="panel indicator"
            key={i}
            onClick={() => pick(i)}
            aria-pressed={metric === i}
            title={explanations[i] + ' · 추이 보기'}
          >
            <span className="metric-label">
              <Icon size={17} color={hues[i]} />
              {label}
            </span>
            <strong>{format(current.numbers[i], i)}</strong>
            <span className="change">
              {delta === null ? (
                '비교 불가'
              ) : (
                <span className={delta < 0 ? 'loss' : 'gain'}>
                  {delta < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
                  {Math.abs(delta).toFixed(1)}%
                </span>
              )}
              <span>이전 {days(range).length}일 대비</span>
            </span>
            <Spark data={current.series.map((v) => v[i])} hue={hues[i]} />
          </button>
        )
      })}
    </section>
  )
}
function ceiling(n: number) {
  const mag = 10 ** Math.floor(Math.log10(n / 4 || 1))
  return (
    4 * mag * ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10].find((step) => step * mag * 4 >= n) ?? 10)
  )
}
function axis(n: number, m: number) {
  return m === 3
    ? num(+n.toFixed(2)) + '%'
    : m === 1
      ? num(n)
      : n >= 10000
        ? num(+(n / 10000).toFixed(2)) + '만'
        : num(n)
}
export function Trend({
  current,
  before,
  metric,
  pick,
  range,
  openDay,
  weekly,
  setWeekly,
  compare,
  setCompare,
}: Props & {
  weekly: boolean
  setWeekly: (v: boolean) => void
  compare: boolean
  setCompare: (v: boolean) => void
  openDay: (day: number, span: number) => void
}) {
  const [active, setActive] = useState<number | null>(null)
  const list = days(range),
    step = weekly && list.length > 7 ? 7 : 1
  const group = (t: Summary) => (step === 7 ? t.weekly : t.series).map((row) => row[metric])
  const a = group(current),
    b = group(before)
  const max = Math.max(0, ...a, ...(compare ? b : []))
  const top = metric === 1 ? Math.ceil((max || 1) / 4) * 4 : ceiling(max * 1.05)
  const index = active !== null && a[active] !== undefined ? active : null
  const x = (i: number) => (a.length === 1 ? 50 : (i * 100) / (a.length - 1))
  const y = (v: number) => 100 - (v * 100) / top
  const pickPoint = (target: HTMLDivElement, clientX: number) => {
    const bounds = target.getBoundingClientRect()
    const point = Math.round(((clientX - bounds.left) * (a.length - 1)) / bounds.width)
    setActive(Math.min(a.length - 1, Math.max(0, point)))
  }
  const single = a.length === 1
  const pos = index ?? 0
  const hoverColor = hues[metric]
  const label = (i: number) =>
    date(list[i]) + (step === 7 ? ' – ' + date(Math.min(range.to, list[i] + 6)) : '')
  const series = curve(a, 800, 200, top)
  const ticks = Math.min(a.length, 7)
  return (
    <section className="panel trend">
      <div className="panel-head">
        <label className="trend-title">
          {metrics[metric].replace('총 ', '')} 추이 <ChevronDown size={16} />
          <select value={metric} aria-label="그래프 지표" onChange={(e) => pick(+e.target.value)}>
            {metrics.map((name, i) => (
              <option value={i} key={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {list.length > 7 ? (
          <label className="unit">
            {weekly ? '주별' : '일별'} <ChevronDown size={14} />
            <select
              aria-label="집계 단위"
              value={step}
              onChange={(e) => {
                setActive(null)
                setWeekly(e.target.value === '7')
              }}
            >
              <option value="1">일별</option>
              <option value="7">주별</option>
            </select>
          </label>
        ) : (
          <span className="muted small">일별</span>
        )}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: hoverColor }} />
          선택 기간
        </span>
        <button
          aria-pressed={compare}
          onClick={() => setCompare(!compare)}
          title="직전 동일 기간 비교 표시 전환"
        >
          <i />
          이전 기간
        </button>
      </div>
      <div
        className="plot"
        onMouseLeave={() => setActive(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setActive(null)
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div className="axis" style={{ top: i * 25 + '%' }} key={i}>
            <span>{axis((top * (4 - i)) / 4, metric)}</span>
          </div>
        ))}
        <svg viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="area" x2="0" y2="1">
              <stop stopColor={hoverColor} stopOpacity=".24" />
              <stop offset="1" stopColor={hoverColor} stopOpacity=".012" />
            </linearGradient>
          </defs>
          {!single && <path d={series + ' L800 200H0Z'} fill="url(#area)" />}
          {!single && compare && (
            <path
              d={curve(b, 800, 200, top)}
              fill="none"
              stroke="#abbad2"
              strokeDasharray="5 5"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {!single && (
            <path
              d={series}
              fill="none"
              stroke={hues[metric]}
              strokeWidth="2.8"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        {single && (
          <div className="bars">
            <i style={{ height: 100 - y(a[0]) + '%', background: hoverColor }} />
            {compare && <i style={{ height: 100 - y(b[0]) + '%' }} />}
          </div>
        )}
        {Array.from({ length: ticks }, (_, i) => {
          const at = ticks < 2 ? 0 : Math.round((i * (a.length - 1)) / (ticks - 1))
          return (
            <span
              className={i % 2 && i !== ticks - 1 ? 'x-label optional' : 'x-label'}
              key={i}
              style={{ left: x(at) + '%' }}
            >
              {date(list[at])}
            </span>
          )
        })}
        <div
          className="chart-control"
          role="slider"
          aria-label="날짜별 지표 탐색, 방향키로 이동 후 Enter로 주문 보기"
          tabIndex={0}
          aria-valuemin={1}
          aria-valuemax={a.length}
          aria-valuenow={pos + 1}
          aria-valuetext={
            label(pos) +
            ' ' +
            format(a[pos], metric) +
            (compare ? ' 이전 기간 ' + format(b[pos], metric) : '')
          }
          onFocus={() => setActive((i) => i ?? 0)}
          onPointerMove={(e) => pickPoint(e.currentTarget, e.clientX)}
          onPointerDown={(e) => pickPoint(e.currentTarget, e.clientX)}
          onClick={(e) => {
            if (!matchMedia('(pointer: coarse)').matches && e.detail) openDay(list[pos], step)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') openDay(list[pos], step)
            else if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
              setActive(Math.min(pos + 1, a.length - 1))
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setActive(Math.max(pos - 1, 0))
            else if (e.key === 'Home') setActive(0)
            else if (e.key === 'End') setActive(a.length - 1)
            else if (e.key === 'Escape') setActive(null)
            else return
            e.preventDefault()
          }}
        />
        {index !== null && (
          <>
            <div className="guide" style={{ left: x(index) + '%' }}>
              <i style={{ top: y(a[index]) + '%', background: hues[metric] }} />
            </div>
            <div
              className="tooltip"
              style={{ left: x(index) + '%', transform: 'translateX(-' + x(index) + '%)' }}
            >
              <b>{label(index)}</b>
              <span>
                선택 기간 <strong>{format(a[index], metric)}</strong>
              </span>
              {compare && (
                <span>
                  이전 기간 <strong>{format(b[index], metric)}</strong>
                </span>
              )}
              <button onClick={() => openDay(list[index], step)}>
                주문 보기 <ArrowRight size={13} />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
export function Channels({ rows, select }: { rows: Order[]; select: (n: number) => void }) {
  const [hover, setHover] = useState<number | null>(null)
  const total = revenue(rows)
  const values = shortChannels.map((_, i) => revenue(rows.filter((o) => o.channel === i)))
  const shares = values.map((v) => (total ? (v * 100) / total : 0))
  return (
    <section className="panel channels">
      <div className="panel-head">
        <h2>채널별 매출</h2>
        <span className="muted small" title="취소 제외">
          매출 비중
        </span>
      </div>
      <div className="donut">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          {shares.map((p, i) => (
            <circle
              r="82"
              cx="100"
              cy="100"
              fill="none"
              stroke={colors[i]}
              strokeWidth={hover === i ? 31 : 26}
              opacity={hover === null || hover === i ? 1 : 0.45}
              key={i}
              pathLength="100"
              strokeDasharray={Math.max(0, p - 0.65) + ' 100'}
              strokeDashoffset={-shares.slice(0, i).reduce((a, b) => a + b, 0)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => select(i)}
            />
          ))}
        </svg>
        <div>
          <span>{hover === null ? '총 매출' : shortChannels[hover]}</span>
          <strong className={hover === null ? '' : 'exact'}>
            {hover === null ? '₩' + compact(total) : won(values[hover])}
          </strong>
        </div>
      </div>
      <div className="breakdown">
        {shortChannels.map((name, i) => (
          <button
            key={name}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => select(i)}
          >
            <i style={{ background: colors[i] }} />
            {name}
            <b>{shares[i].toFixed(1)}%</b>
          </button>
        ))}
      </div>
    </section>
  )
}

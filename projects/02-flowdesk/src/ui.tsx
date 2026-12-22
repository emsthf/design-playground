import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Search,
  PackageOpen,
} from 'lucide-react'
import {
  channels,
  shortChannels,
  date,
  dayNumber,
  dayString,
  end,
  type Order,
  type Range,
  productImg,
  products,
  states,
  customerName,
  won,
  rangeText,
} from './data'

export function Dialog({
  children,
  close,
  title,
  drawer = false,
}: {
  children: ReactNode
  close: () => void
  title: string
  drawer?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLInputElement>('input[type=search]')?.focus()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={drawer ? 'drawer' : ''}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-top">
          <h2>{title}</h2>
          <button className="icon" aria-label="닫기" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function DateFilter({ value, apply }: { value: Range; apply: (r: Range) => void }) {
  const [open, setOpen] = useState(false),
    [from, setFrom] = useState(''),
    [to, setTo] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('pointerdown', outside)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('keydown', key)
    }
  }, [])
  function choose(r: Range) {
    setOpen(false)
    apply(r)
  }
  const range = { from: dayNumber(from), to: dayNumber(to) }
  const valid =
    range.from >= 31 && range.to <= end && range.from <= range.to && range.to - range.from < 30
  return (
    <div className="date-filter" ref={ref}>
      <button
        className="btn date"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open)
          setFrom(dayString(value.from))
          setTo(dayString(value.to))
        }}
      >
        <CalendarDays />
        {rangeText(value)}
        <ChevronDown />
      </button>
      {open && (
        <div className="popover">
          <h3>조회 기간</h3>
          <div className="presets">
            {[7, 14, 30].map((d) => (
              <button
                className={
                  'btn ' + (value.from === end - d + 1 && value.to === end ? 'selected' : '')
                }
                key={d}
                onClick={() => choose({ from: end - d + 1, to: end })}
              >
                최근 {d}일
              </button>
            ))}
          </div>
          <label>
            시작일
            <input
              type="date"
              min={dayString(31)}
              max={dayString(end)}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            종료일
            <input
              type="date"
              min={dayString(31)}
              max={dayString(end)}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <p className={valid ? 'muted' : 'error'}>2026년 5~6월 중 최대 30일을 선택하세요.</p>
          <button className="btn primary full" disabled={!valid} onClick={() => choose(range)}>
            적용하기
          </button>
        </div>
      )}
    </div>
  )
}
export function Channel({ i }: { i: number }) {
  return <span className="channel-name">{shortChannels[i]}</span>
}
export function Status({ value }: { value: number }) {
  return <span className={'status state' + value}>{states[value]}</span>
}
export function Pager({
  page,
  total,
  set,
}: {
  page: number
  total: number
  set: (n: number) => void
}) {
  return total > 1 ? (
    <div className="pager">
      <button
        className="icon"
        aria-label="이전 페이지"
        disabled={page === 1}
        onClick={() => set(page - 1)}
      >
        <ChevronLeft />
      </button>
      {Array.from(
        { length: Math.min(total, 5) },
        (_, i) => i + Math.max(1, Math.min(total - 4, page - 2)),
      ).map((n) => (
        <button key={n} aria-current={page === n ? 'page' : undefined} onClick={() => set(n)}>
          {n}
        </button>
      ))}
      <button
        className="icon"
        aria-label="다음 페이지"
        disabled={page === total}
        onClick={() => set(page + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  ) : null
}
export function SearchInput({
  q,
  update,
  hint,
  focus = false,
}: {
  q: string
  update: (v: string) => void
  hint: string
  focus?: boolean
}) {
  return (
    <div className="search-input">
      <Search size={17} />
      <input
        autoFocus={focus}
        type="search"
        aria-label={hint}
        value={q}
        placeholder={hint}
        onChange={(e) => update(e.target.value)}
      />
    </div>
  )
}
export function matches(o: Order, q: string) {
  return [o.id, customerName(o.customer), products[o.product].name].some((v) =>
    v.toLowerCase().includes(q.trim().toLowerCase()),
  )
}
export function Empty({ reset }: { reset?: () => void }) {
  return (
    <div className="empty">
      <PackageOpen size={27} />
      표시할 결과가 없습니다.{reset && <button onClick={reset}>필터 초기화</button>}
    </div>
  )
}
export function OrderTable({
  rows,
  open,
  more,
  reset,
}: {
  rows: Order[]
  open: (o: Order) => void
  more?: () => void
  reset?: () => void
}) {
  const [sort, setSort] = useState<'amount' | 'id'>('id')
  const [dir, setDir] = useState(-1),
    [page, setPage] = useState(1)
  const size = more ? 5 : 10
  const count = Math.ceil(rows.length / size)
  const current = Math.min(page, count) || 1
  const data = more
    ? rows
    : [...rows].sort(
        (a, b) => dir * (sort === 'id' ? a.id.localeCompare(b.id) : a.amount - b.amount),
      )
  function sortHeader(key: 'amount' | 'id', label: string) {
    const Icon = key !== sort ? ChevronsUpDown : dir < 0 ? ArrowDown : ArrowUp
    return more ? (
      label
    ) : (
      <button
        className="sort"
        onClick={() => {
          setSort(key)
          setDir(key === sort ? -dir : -1)
          setPage(1)
        }}
      >
        {label}
        <Icon size={13} />
      </button>
    )
  }
  return (
    <>
      {more && (
        <div className="panel-head">
          <h2>최근 주문</h2>
          <button className="view" onClick={more}>
            전체 보기 <ChevronRight />
          </button>
        </div>
      )}
      <div className="table-scroll">
        <table className={'orders ' + (more ? 'recent' : 'all')}>
          <thead>
            <tr>
              <th>{sortHeader('id', '주문번호')}</th>
              <th>주문자</th>
              {!more && <th>상품</th>}
              <th>판매 채널</th>
              <th>{sortHeader('amount', '주문 금액')}</th>
              <th>상태</th>
              <th>주문 일시</th>
            </tr>
          </thead>
          <tbody>
            {data.slice((current - 1) * size, current * size).map((o) => (
              <tr key={o.id} onClick={() => open(o)}>
                <td>
                  <button
                    className="order-link"
                    onClick={(e) => {
                      e.stopPropagation()
                      open(o)
                    }}
                  >
                    {o.id}
                  </button>
                </td>
                <td>{customerName(o.customer)}</td>
                {!more && (
                  <td>
                    <div className="item-name">
                      <img src={productImg(o.product)} alt="" />
                      {products[o.product].name}
                    </div>
                  </td>
                )}
                <td>
                  <Channel i={o.channel} />
                </td>
                <td className="amount">{won(o.amount)}</td>
                <td>
                  <Status value={o.status} />
                </td>
                <td className="when">
                  {date(o.day)} {o.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <Empty reset={reset} />}
      {!more && <Pager page={current} total={count} set={setPage} />}
    </>
  )
}
export function OrderDetail({ order: o, advance }: { order: Order; advance: () => void }) {
  const item = products[o.product]
  return (
    <>
      <div className="detail-line">
        <strong>{o.id}</strong>
        <Status value={o.status} />
      </div>
      <div className="detail-item">
        <img src={productImg(o.product)} alt="" />
        <div>
          <h3>{item.name}</h3>
          {item.variant} · {o.qty}개
        </div>
      </div>
      <dl>
        {[
          ['주문 일시', date(o.day, true) + ' ' + o.time],
          ['주문자', customerName(o.customer)],
          ['판매 채널', channels[o.channel]],
          ['상품 단가', won(item.price)],
          ['주문 금액', won(o.amount)],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {o.status < 4 && (
        <ol className="steps">
          {states.slice(0, 4).map((s, i) => (
            <li key={s} className={i <= o.status ? 'reached' : ''}>
              {s}
            </li>
          ))}
        </ol>
      )}
      {o.status < 3 && (
        <button className="btn primary full" onClick={advance}>
          {['배송 준비로 변경', '발송 처리', '배송 완료로 변경'][o.status]}
        </button>
      )}
      <p className="notice">
        {o.status === 4
          ? '취소된 주문은 매출에서 제외됩니다.'
          : '시연용 주문입니다. 상태 변경은 이 브라우저에만 저장됩니다.'}
      </p>
    </>
  )
}

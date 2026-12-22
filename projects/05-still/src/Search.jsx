import React, { useState } from 'react'
import {
  CalendarDays,
  MapPin,
  UsersRound,
  Search,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react'
import {
  stays,
  defaults,
  asDate,
  today,
  DAY,
  busy,
  daysBetween,
  fullDate,
  shortDate,
  rangeName,
} from './data'

export function Counter({ value, set, max = 6 }) {
  return (
    <div className="counter">
      <button
        className="circle"
        aria-label="인원 줄이기"
        disabled={value <= 1}
        onClick={() => set(value - 1)}
      >
        <Minus />
      </button>
      <span aria-live="polite">{value}명</span>
      <button
        className="circle"
        aria-label="인원 늘리기"
        disabled={value >= max}
        onClick={() => set(value + 1)}
      >
        <Plus />
      </button>
    </div>
  )
}
export function SearchBar({ q, open, submit }) {
  return (
    <div className="search" role="search">
      {[
        [MapPin, '여행지', q.region || '어디로 떠나시나요?', 'region'],
        [CalendarDays, '체크인 · 체크아웃', rangeName(q), 'dates'],
        [UsersRound, '인원', q.guests + '명', 'guests'],
      ].map(([Icon, label, value, k]) => (
        <button key={k} className={'field ' + k} onClick={() => open(k)}>
          <Icon />
          <span>
            <b>{label}</b>
            <span>{value}</span>
          </span>
        </button>
      ))}
      <button className="solid find" onClick={submit}>
        <Search />
        검색
      </button>
    </div>
  )
}

export function Calendar({ q, apply, stay, orders }) {
  const [from, start] = useState(q.from)
  const [to, end] = useState(q.to)
  const [month, step] = useState(() => {
    const d = asDate(q.from ?? today)
    return d.getUTCFullYear() * 12 + d.getUTCMonth()
  })
  const first = Date.UTC(Math.floor(month / 12), month % 12, 1) / DAY
  const next = Date.UTC(Math.floor(month / 12), (month % 12) + 1, 1) / DAY
  const unavailable = (n) => stay && busy(stay, n, orders)
  const choosingEnd = from != null && to == null
  const blocked = (n) =>
    n < today ||
    n > today + 365 ||
    (choosingEnd && n > from
      ? daysBetween(from, n).some(unavailable)
      : unavailable(n) || n === today + 365)
  function choose(n) {
    if (choosingEnd && n > from) end(n)
    else {
      start(n)
      end(null)
    }
  }
  return (
    <>
      <h2>날짜 선택</h2>
      <p aria-live="polite">
        {from == null
          ? '체크인 날짜를 선택해 주세요.'
          : shortDate(from) +
            '  –  ' +
            (to ? shortDate(to) + '　' + (to - from) + '박' : '체크아웃 선택')}
      </p>
      <div className="row month">
        <button
          className="circle"
          aria-label="이전 달"
          disabled={first <= today}
          onClick={() => step(month - 1)}
        >
          <ChevronLeft />
        </button>
        <b>
          {Math.floor(month / 12)}년 {(month % 12) + 1}월
        </b>
        <button
          className="circle"
          aria-label="다음 달"
          disabled={next > today + 365}
          onClick={() => step(month + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="calendar">
        {[...'일월화수목금토'].map((day) => (
          <small key={day}>{day}</small>
        ))}
        {daysBetween(first, next).map((n) => (
          <button
            key={n}
            style={n === first ? { gridColumnStart: asDate(n).getUTCDay() + 1 } : undefined}
            className={n === from || n === to ? 'chosen' : n > from && n < to ? 'between' : ''}
            aria-label={fullDate(n)}
            aria-pressed={n === from || n === to}
            disabled={blocked(n)}
            onClick={() => choose(n)}
          >
            {n - first + 1}
          </button>
        ))}
      </div>
      <p className="note">
        {stay ? '취소선이 있는 날은 선택할 수 없어요.' : '오늘부터 1년 이내로 선택할 수 있어요.'}
      </p>
      <Actions
        reset={() => {
          start(null)
          end(null)
        }}
        apply={() => apply({ from, to })}
        disabled={choosingEnd}
      />
    </>
  )
}
function Actions({ reset, apply, disabled }) {
  return (
    <div className="row actions">
      <button className="link" onClick={reset}>
        초기화
      </button>
      <button className="solid" onClick={apply} disabled={disabled}>
        적용하기
      </button>
    </div>
  )
}
export function Criteria({ kind, q, apply }) {
  const [draft, set] = useState(q)
  const { features, guests, budget } = draft
  const options = Array.from(new Set(stays.flatMap((s) => s.features)))
  if (kind === 'region')
    return (
      <>
        <h2>여행지 선택</h2>
        <div className="regions">
          {['', ...new Set(stays.map((s) => s.region))].map((r) => (
            <button key={r} className="row" onClick={() => apply({ region: r })}>
              <b>{r || '전국'}</b>
              <span>
                {r
                  ? stays
                      .filter((s) => s.region === r)
                      .map((s) => s.city)
                      .join(' · ')
                  : '모든 여행지'}
              </span>
              {r === q.region && <Check />}
            </button>
          ))}
        </div>
      </>
    )
  if (kind === 'guests')
    return (
      <>
        <h2>인원 선택</h2>
        <div className="row">
          <span>투숙 인원</span>
          <Counter value={guests} set={(n) => set({ ...draft, guests: n })} />
        </div>
        <p>기준 2인 초과 시 1인당 1박 30,000원이 추가됩니다.</p>
        <button className="solid wide" onClick={() => apply({ guests })}>
          적용하기
        </button>
      </>
    )
  return (
    <>
      <h2>상세 필터</h2>
      <h3>1박 예산</h3>
      <p>인원 추가 요금 포함, 금·토 추가 요금 제외</p>
      <div className="chips">
        {[0, 250000, 350000, 450000].map((n) => (
          <button aria-pressed={budget === n} key={n} onClick={() => set({ ...draft, budget: n })}>
            {n ? n / 10000 + '만원 이하' : '전체'}
          </button>
        ))}
      </div>
      <h3>공간과 편의시설</h3>
      <p>선택한 조건을 모두 갖춘 숙소를 찾아요.</p>
      <div className="chips">
        {options.map((f) => (
          <button
            key={f}
            aria-pressed={features.includes(f)}
            onClick={() =>
              set({
                ...draft,
                features: features.includes(f) ? features.filter((a) => a !== f) : [...features, f],
              })
            }
          >
            {f}
          </button>
        ))}
      </div>
      <Actions
        reset={() => set({ ...q, features: [], budget: defaults.budget })}
        apply={() => apply({ features, budget })}
      />
    </>
  )
}

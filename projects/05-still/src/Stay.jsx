import React, { useState, useRef } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  CalendarDays,
  Check,
  MapPin,
  ChevronDown,
  ArrowLeft,
} from 'lucide-react'
import { photo, price, won, fits, rangeName, fullDate, stays } from './data'
import { Counter, Calendar } from './Search'

export function useSwipe(next) {
  const start = useRef()
  return {
    onTouchStart: (e) => (start.current = e.touches[0]),
    onTouchEnd: (e) => {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.clientX
      const dy = e.changedTouches[0].clientY - start.current.clientY
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) next(dx < 0 ? 1 : -1)
      start.current = null
    },
  }
}
export function Save({ s, saved, toggle }) {
  const active = saved.includes(s.id)
  return (
    <button
      className="save"
      aria-label={s.name + ' 저장'}
      aria-pressed={active}
      onClick={() => toggle(s.id)}
    >
      <Heart fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Card({ s, q, show, ...saved }) {
  const { nights, total } = price(s, q)
  return (
    <article className="card">
      <button onClick={() => show(s)}>
        <div className="pic">
          <img src={photo(s)} alt={s.views[0]} />
        </div>
        <div className="row">
          <h3>{s.name}</h3>
          <span>{s.location}</span>
        </div>
        <div className="facts">
          {s.type} · 최대 {s.max}명
        </div>
        <div className="rate">
          <strong>
            {won(total)}
            {!q.from && '~'}
          </strong>{' '}
          / {nights}박
        </div>
      </button>
      <Save s={s} {...saved} />
    </article>
  )
}
function Bill({ s, q }) {
  const { nights, basic, extra, weekend, total } = price(s, q)
  return (
    <div className="bill">
      <div className="row">
        <span>
          {won(s.price)} × {nights}박
        </span>
        {won(basic)}
      </div>
      {weekend > 0 && (
        <div className="row">
          <span>금·토 {weekend}박 추가</span>
          {won(weekend * 40000)}
        </div>
      )}
      {extra > 0 && (
        <div className="row">
          <span>
            {q.guests - 2}인 × {nights}박 추가
          </span>
          {won(extra)}
        </div>
      )}
      <strong className="row">
        <span>{q.from ? '총 결제 금액' : '1박 기준'}</span>
        {won(total)}
        {!q.from && '~'}
      </strong>
    </div>
  )
}
export function Stay({ s, search, orders, book, saved, toggle, history }) {
  const [q, set] = useState({ ...search, guests: Math.min(search.guests, s.max) })
  const [i, slide] = useState(0)
  const [stage, go] = useState('detail')
  const next = (n) => slide((i + n + 3) % 3)
  const swipe = useSwipe(next)
  const ok = fits(s, q, orders)
  if (stage === 'dates')
    return (
      <div className="pad">
        <button className="back" onClick={() => go('detail')}>
          <ArrowLeft /> {s.name}
        </button>
        <Calendar
          q={q}
          orders={orders}
          stay={s}
          apply={(range) => {
            set({ ...q, ...range })
            go('detail')
          }}
        />
      </div>
    )
  if (stage === 'done')
    return (
      <div className="pad success">
        <Check />
        <h2>시연 예약을 완료했어요</h2>
        <p>
          {s.name} · {q.guests}명<br />
          {rangeName(q)}
        </p>
        <p>이 브라우저의 예약 내역에서 확인할 수 있습니다.</p>
        <button className="solid wide" onClick={history}>
          예약 내역 보기
        </button>
      </div>
    )
  if (stage === 'review')
    return (
      <div className="pad">
        <button className="back" onClick={() => go('detail')}>
          <ArrowLeft /> 일정 변경
        </button>
        <h2>예약 확인</h2>
        <h3>
          {s.name} · {q.guests}명
        </h3>
        <p>
          체크인　 {fullDate(q.from)} 15시
          <br />
          체크아웃 {fullDate(q.to)} 11시
        </p>
        <Bill s={s} q={q} />
        <p>
          실제 결제 없이 이 브라우저에만 저장되는 시연 예약입니다. 예약 내역에서 취소할 수 있습니다.
        </p>
        <button
          className="solid wide"
          disabled={!ok}
          onClick={() => {
            book({ id: s.id, from: q.from, to: q.to, guests: q.guests })
            go('done')
          }}
        >
          {won(price(s, q).total)} 시연 예약 확정
        </button>
      </div>
    )
  return (
    <>
      <div className="album">
        <div className="gallery" {...swipe}>
          <img key={i} src={photo(s, i)} alt={s.views[i]} />
          <button aria-label="이전 사진" onClick={() => next(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label="다음 사진" onClick={() => next(1)}>
            <ChevronRight />
          </button>
          <span aria-live="polite">
            {s.views[i]}　{i + 1} / 3
          </span>
          <Save s={s} saved={saved} toggle={toggle} />
        </div>
        <div className="thumbnails">
          {[1, 2].map((delta) => {
            const n = (i + delta) % 3
            return (
              <button key={n} onClick={() => slide(n)}>
                <img src={photo(s, n)} alt={s.views[n]} />
              </button>
            )
          })}
        </div>
      </div>
      <div className="detail">
        <section className="identity">
          <small>
            <MapPin />
            {s.location} {s.area}
          </small>
          <h2>
            {s.name} <em>{s.en}</em>
          </h2>
          <div>
            {s.type} · 침실 {s.rooms}개 · 기준 2명 / 최대 {s.max}명
          </div>
        </section>
        <section className="writing">
          <h3>{s.intro}</h3>
          <p>{s.copy}</p>
          <div className="tags">
            {s.features.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>
          <p className="note">
            체크인 15시 · 체크아웃 11시
            <br />
            금·토 1박당 40,000원 추가
            <br />
            기준 인원 초과 시 1인 1박당 30,000원 추가
          </p>
        </section>
        <aside>
          <button className="pick" onClick={() => go('dates')}>
            <CalendarDays />
            {rangeName(q)}
            <ChevronDown />
          </button>
          <div className="row">
            <b>인원</b>
            <Counter value={q.guests} max={s.max} set={(guests) => set({ ...q, guests })} />
          </div>
          {search.guests > s.max && <p>최대 인원 {s.max}명에 맞춰 조정했어요.</p>}
          {ok ? <Bill s={s} q={q} /> : <p>이미 예약된 날짜가 포함되어 있어요.</p>}
          <button className="solid wide" onClick={() => go(q.from && ok ? 'review' : 'dates')}>
            {!ok ? '다른 날짜 선택' : q.from ? '예약하기' : '날짜 선택하기'}
          </button>
        </aside>
      </div>
    </>
  )
}

export function Orders({ orders, cancel }) {
  const [confirm, set] = useState(null)
  return (
    <>
      <h2>예약 내역</h2>
      <p>이 브라우저에서 진행한 시연 예약입니다.</p>
      {orders.map((q, i) => {
        const s = stays[q.id]
        return (
          <div key={q.from + '-' + q.id} className="order">
            <div className="row">
              <h3>
                {s.name}　{q.guests}명
              </h3>
              <strong>{won(price(s, q).total)}</strong>
            </div>
            <p>
              {fullDate(q.from)} – {fullDate(q.to)}
              <br />
              체크인 15시 · 체크아웃 11시
            </p>
            {confirm === i ? (
              <div className="row">
                <b>취소할까요?</b>
                <button onClick={() => set(null)}>유지</button>
                <button
                  className="link"
                  onClick={() => {
                    cancel(i)
                    set(null)
                  }}
                >
                  취소 확정
                </button>
              </div>
            ) : (
              <button className="link" onClick={() => set(i)}>
                예약 취소
              </button>
            )}
          </div>
        )
      })}
    </>
  )
}

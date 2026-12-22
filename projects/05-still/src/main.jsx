import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  ChevronLeft,
  ChevronRight,
  CalendarCheck,
  Heart,
  Menu,
  X,
  SlidersHorizontal,
  Map as MapIcon,
  LayoutGrid,
  ArrowUp,
} from 'lucide-react'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/dm-sans/latin-500.css'
import 'pretendard/dist/web/variable/pretendardvariable.css'
import './style.css'
import { stays, groups, photo, price, matches, defaults } from './data'
import { Calendar, Criteria, SearchBar } from './Search'
import { Stay, Card, Orders, useSwipe } from './Stay'
import MapView from './Map'

function useLocal(key) {
  const [items, update] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('still.' + key)) || []
    } catch {
      return []
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('still.' + key, JSON.stringify(items))
    } catch {
      /* Storage is optional. */
    }
  }, [items, key])
  return [items, update]
}
function Modal({ close, large, children }) {
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    ref.current.scrollTop = 0
  }, [large])
  return (
    <dialog
      ref={ref}
      aria-label="스테이 정보와 선택"
      className={large ? 'large' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className={large ? '' : 'pad'}>
        <button className="close" aria-label="닫기" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}

function Cover({ show, children }) {
  const [index, set] = useState(0)
  const s = stays[index]
  const next = (n) => set((index + n + 3) % 3)
  const swipe = useSwipe(next)
  return (
    <section className="hero" {...swipe}>
      <button
        className="scene"
        tabIndex={-1}
        aria-label={s.name + ' 상세 보기'}
        onClick={() => show(s)}
      >
        <img
          key={index}
          className={'slide s' + index}
          src={photo(s)}
          fetchPriority="high"
          alt={s.views[0]}
        />
      </button>
      <div className="wrap frame">
        <div className="copy">
          <h1>
            Find your <em>Still.</em>
          </h1>
          <p>오롯한 쉼을 위한 공간을 발견하세요.</p>
          <div className="controls">
            <button className="circle" aria-label="이전 스테이" onClick={() => next(-1)}>
              <ChevronLeft />
            </button>
            <button className="circle" aria-label="다음 스테이" onClick={() => next(1)}>
              <ChevronRight />
            </button>
            <span>0{index + 1}</span>
            <div className="track">
              <i style={{ left: (index * 100) / 3 + '%' }} />
            </div>
            <span>03</span>
          </div>
        </div>
        <button className="caption" aria-live="polite" onClick={() => show(s)}>
          <MapPin />
          {s.location}
          <i />
          {s.name}
          <ArrowUpRight />
        </button>
      </div>
      {children}
    </section>
  )
}
function Picks({ card, all }) {
  const [index, set] = useState(0)
  const order = [4, 1, 2, 3, 0, 6, 5]
  const next = (n) => set((index + n + order.length) % order.length)
  const swipe = useSwipe(next)
  return (
    <section className="picks wrap">
      <div className="row sectionTitle">
        <h2>Still Picks</h2>
        <div>
          <button className="all" onClick={all}>
            전체 보기
            <ArrowRight />
          </button>
          <button className="circle" aria-label="이전 추천" onClick={() => next(-1)}>
            <ChevronLeft />
          </button>
          <button className="circle" aria-label="다음 추천" onClick={() => next(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="grid" {...swipe}>
        {[0, 1, 2].map((n) => card(stays[order[(index + n) % order.length]]))}
      </div>
    </section>
  )
}
function App() {
  const [page, setPage] = useState('home')
  const [modal, open] = useState(null)
  const [q, set] = useState(defaults)
  const [sort, sortBy] = useState('추천순')
  const [saved, store] = useLocal('saved')
  const [orders, write] = useLocal('orders')
  const home = page === 'home'
  const results = page === 'list' || page === 'map'
  useEffect(() => {
    const restore = ({ state }) => {
      open(null)
      setPage(state?.page || 'home')
      set(state?.q || defaults)
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  useEffect(() => {
    window.history.replaceState({ page, q }, '')
  }, [page, q])
  const close = () => open(null)
  function go(p, query) {
    close()
    if (p !== page) window.history.pushState({ page: p, q: query || q }, '')
    if (query) set(query)
    setPage(p)
    requestAnimationFrame(() =>
      document.getElementById(p === 'collection' ? 'collections' : 'top').scrollIntoView(),
    )
  }
  const browse = () => go('list', defaults)
  const show = (s) => open(s)
  const toggle = (id) => store(saved.includes(id) ? saved.filter((n) => n !== id) : [id, ...saved])
  const card = (s) => <Card key={s.id} {...{ s, saved, toggle, show, q: results ? q : defaults }} />
  const items = stays.filter((s) => matches(s, q, orders))
  if (sort !== '추천순')
    items.sort((a, b) => (price(a, q).total - price(b, q).total) * (sort === '낮은 가격순' ? 1 : -1))
  const apply = (delta) => {
    set({ ...q, ...delta })
    close()
  }
  const search = <SearchBar q={q} open={open} submit={() => go(page === 'map' ? 'map' : 'list')} />
  const nav = (
    <>
      <button onClick={() => go('list', results ? q : defaults)}>스테이 찾기</button>
      <button onClick={() => go('map', results ? q : defaults)}>지도 탐색</button>
      <button onClick={() => go('collection', defaults)}>컬렉션</button>
    </>
  )
  const user = (
    <>
      <button aria-label="위시리스트" onClick={() => go('saved', defaults)}>
        <Heart fill={saved.length ? 'currentColor' : 'none'} />
        <span>위시리스트</span>
      </button>
      <i />
      <button aria-label="예약 내역" onClick={() => open('orders')}>
        <CalendarCheck />
        <span>예약 내역</span>
      </button>
    </>
  )
  const collections = (
    <section id="collections" className="wrap collection">
      <div className="sectionTitle row">
        <h2>Collections</h2>
        {!home && (
          <button className="all" onClick={browse}>
            전체 숙소
            <ArrowRight />
          </button>
        )}
      </div>
      <div className="grid">
        {groups.map((g) => (
          <button key={g.id} onClick={() => go('list', { ...defaults, features: [g.tag] })}>
            <img loading="lazy" src={photo(stays[g.id], g.id === 3 ? 0 : 1)} alt="" />
            <span>
              {g.sub}
              <b>
                {g.title} <ArrowUpRight />
              </b>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
  const subtitle = q.from ? q.to - q.from + '박 총액' : '1박 기준'
  return (
    <div id="top">
      <header className={home ? 'transparent' : ''}>
        <div className="nav">
          <button className="brand" onClick={() => go('home', defaults)}>
            STILL
          </button>
          <nav>{nav}</nav>
          <div className="user">
            {user}
            <button aria-label="메뉴" className="menu" onClick={() => open('menu')}>
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main>
        {home && (
          <>
            <Cover show={show}>{search}</Cover>
            <Picks card={card} all={browse} />
          </>
        )}
        {(page === 'collection' || home) && collections}
        {results && (
          <div className="wrap results">
            {search}
            <div className="row tools">
              <h2>
                스테이 <em>{items.length}</em>
              </h2>
              <div>
                <select aria-label="정렬" value={sort} onChange={(e) => sortBy(e.target.value)}>
                  {['추천순', '낮은 가격순', '높은 가격순'].map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
                <button onClick={() => open('filters')}>
                  <SlidersHorizontal />
                  필터
                </button>
                <button onClick={() => go(page === 'map' ? 'list' : 'map')}>
                  {page === 'map' ? (
                    <>
                      <LayoutGrid />
                      목록
                    </>
                  ) : (
                    <>
                      <MapIcon />
                      지도
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="summary" aria-live="polite">
              <span>
                {q.guests}명 · {subtitle}
              </span>
              {q.features.map((f) => (
                <button key={f} onClick={() => apply({ features: q.features.filter((a) => a !== f) })}>
                  {f}
                  <X />
                </button>
              ))}
              {!!q.budget && (
                <button onClick={() => apply({ budget: 0 })}>
                  {q.budget / 10000}만원 이하
                  <X />
                </button>
              )}
              <button className="link" onClick={() => set(defaults)}>
                조건 초기화
              </button>
            </div>
            {!items.length ? (
              <div className="empty">
                <h3>조건에 맞는 스테이가 없어요.</h3>
                <p>다른 날짜나 여행지를 선택해 보세요.</p>
                <button className="solid" onClick={() => set(defaults)}>
                  모든 스테이 보기
                </button>
              </div>
            ) : page === 'map' ? (
              <MapView key={JSON.stringify(q)} items={items} q={q} show={show} />
            ) : (
              <div className="grid">{items.map(card)}</div>
            )}
          </div>
        )}
        {page === 'saved' && (
          <section className="wrap saved">
            <h2>위시리스트</h2>
            {saved.length ? (
              <div className="grid">{saved.map((id) => card(stays[id]))}</div>
            ) : (
              <div className="empty">
                <Heart />
                <h3>저장한 스테이가 없어요.</h3>
                <p>사진의 하트를 눌러 마음에 드는 곳을 모아 보세요.</p>
                <button className="solid" onClick={browse}>
                  스테이 찾기
                </button>
              </div>
            )}
          </section>
        )}
      </main>
      <footer>
        <div className="wrap row">
          <button className="brand" onClick={() => go('home', defaults)}>
            STILL
          </button>
          <small>가상의 숙소로 구성한 예약 체험 서비스입니다.</small>
          <button className="circle" aria-label="맨 위로" onClick={() => window.scrollTo(0, 0)}>
            <ArrowUp />
          </button>
        </div>
      </footer>
      {modal && (
        <Modal key={modal.id ?? modal} close={close} large={modal.id != null}>
          {modal === 'menu' && (
            <div className="mobileNav">
              {nav}
              {user}
            </div>
          )}
          {modal === 'orders' && (
            <>
              <Orders orders={orders} cancel={(i) => write(orders.filter((_, n) => n !== i))} />
              {!orders.length && (
                <div className="empty">
                  <h3>아직 예약한 숙소가 없어요.</h3>
                  <button className="solid" onClick={browse}>
                    스테이 찾기
                  </button>
                </div>
              )}
            </>
          )}
          {modal === 'dates' && <Calendar {...{ orders, q, apply }} />}
          {['region', 'guests', 'filters'].includes(modal) && (
            <Criteria kind={modal} {...{ q, apply }} />
          )}
          {modal.id != null && (
            <Stay
              s={modal}
              search={results ? q : defaults}
              {...{ orders, saved, toggle }}
              book={(b) => write([b, ...orders])}
              history={() => open('orders')}
            />
          )}
        </Modal>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)

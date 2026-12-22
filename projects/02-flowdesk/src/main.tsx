import { createRoot } from 'react-dom/client'
import { useState, useEffect, useRef, useMemo, type ReactNode } from 'react'
import {
  Bell,
  Box,
  ChartNoAxesCombined,
  Check,
  ChevronsUpDown as Chevrons,
  ChevronRight,
  CircleHelp,
  Download,
  LayoutDashboard,
  Menu,
  PanelLeft,
  Search,
  Settings2,
  ShoppingBag,
  Store,
  Users,
  X,
  Filter,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react'
import {
  aggregate,
  orders,
  products,
  channels,
  shortChannels,
  states,
  filterRange,
  customerName,
  won,
  previous,
  rangeText,
  productImg,
  num,
  units,
  revenue,
  end,
  date,
  csv,
  type Order,
  type Range,
  type Changes,
} from './data'
import { Channels, Indicators, Trend } from './charts'
import {
  Dialog,
  DateFilter,
  Status,
  OrderTable,
  OrderDetail,
  SearchInput,
  Pager,
  matches,
  Empty,
} from './ui'
import 'pretendard/dist/web/variable/pretendardvariable.css'
import '@fontsource-variable/manrope/index.css'
import './style.css'

const nav = ['대시보드', '주문 관리', '상품 관리', '고객 관리', '매출 분석']
const icons = [LayoutDashboard, ShoppingBag, Box, Users, ChartNoAxesCombined]
const defaultRange = { from: end - 29, to: end }
const stockLimit = 10
type Panel =
  | 'search'
  | 'order'
  | 'stock'
  | 'alerts'
  | 'settings'
  | 'help'
  | 'customer'
  | 'export'
  | 'account'
  | null
function storage<T>(key: string, initial: T): T {
  try {
    return JSON.parse(localStorage.getItem('flowdesk.' + key) ?? 'null') ?? initial
  } catch {
    return initial
  }
}
function useStored<T>(key: string, initial: T) {
  const [state, set] = useState<T>(() => storage(key, initial))
  useEffect(() => {
    try {
      localStorage.setItem('flowdesk.' + key, JSON.stringify(state))
    } catch {}
  }, [state, key])
  return [state, set] as const
}
function Brand({ id }: { id: number }) {
  return (
    <span className={'channel-logo ch' + id} aria-hidden="true">
      {id === 0 ? <Store size={16} /> : ['', 'N', 'C', '오'][id]}
    </span>
  )
}
function SectionLink({ label, Icon, act }: { label: string; Icon: LucideIcon; act: () => void }) {
  return (
    <button title={label} className="side-link" onClick={act}>
      <Icon />
      <span>{label}</span>
    </button>
  )
}
function App() {
  const [page, setPage] = useState(0),
    [range, setRange] = useState<Range>(defaultRange)
  const [metric, setMetric] = useState(0),
    [channel, setChannel] = useState(-1),
    [status, setStatus] = useState(-1)
  const [modal, setModal] = useState<Panel>(null),
    [q, setQ] = useState(''),
    [search, setSearch] = useState('')
  const [orderId, setOrder] = useState(''),
    [product, setProduct] = useState(0),
    [customer, setCustomer] = useState(0)
  const [collapsed, setCollapsed] = useState(false),
    [mobile, setMobile] = useState(false)
  const [stockFilter, setStockFilter] = useState(false),
    [restock, setRestock] = useState('10')
  const [changes, setChanges] = useStored<Changes>('orders', {}),
    [extra, setExtra] = useStored<Changes>('stocks', {})
  const [dense, setDense] = useStored('dense', false)
  const [toast, setToast] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const notify = (s: string) => {
    clearTimeout(timer.current)
    setToast(s)
    timer.current = window.setTimeout(() => setToast(''), 2600)
  }
  const data = useMemo(
    () => orders.map((o) => ({ ...o, status: changes[o.id] ?? o.status })),
    [changes],
  )
  const pending = data.filter((o) => o.status === 0)
  const [stockSort, setStockSort] = useState('sales')
  const [custPage, setCustPage] = useState(1)
  const selected = filterRange(data, range)
  const shown = selected.filter(
    (o) =>
      (channel === -1 || o.channel === channel) &&
      (status === -1 || o.status === status) &&
      matches(o, q),
  )
  const cur = aggregate(selected, range),
    prev = previous(range),
    before = aggregate(data, prev)
  const stock = products
    .map((p, id) => {
      const list = selected.filter((o) => o.product === id)
      return {
        ...p,
        id,
        stock: p.stock + (extra[id] || 0),
        sales: units(list),
        total: revenue(list),
      }
    })
    .sort((a, b) => b.sales - a.sales || a.id - b.id)
  const low = stock.filter((p) => p.stock <= stockLimit)
  const found = stock.find((p) => p.id === product)!
  const inventory = (stockFilter ? low : stock)
    .filter((p) => p.name.includes(q.trim()))
    .sort((a, b) =>
      stockSort === 'stock' ? a.stock - b.stock : stockSort === 'total' ? b.total - a.total : 0,
    )
  const byCustomer = new Map<number, Order[]>()
  for (const order of selected) {
    const group = byCustomer.get(order.customer)
    if (group) group.push(order)
    else byCustomer.set(order.customer, [order])
  }
  const buyers = Array.from(byCustomer, ([id, list]) => ({
    id,
    name: customerName(id),
    total: revenue(list),
    last: list[0],
    count: list.length,
  }))
    .filter((b) => b.name.includes(q.trim()))
    .sort((a, b) => b.total - a.total)
  const order = data.find((o) => o.id === orderId)
  const [exportKind, setExportKind] = useState(0)
  const [scope, setScope] = useState<(Range & { page: number }) | null>(null)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1000px)')
    const hide = () => setMobile(false)
    mq.addEventListener('change', hide)
    if (mobile) document.querySelector<HTMLButtonElement>('aside .mobile-only')?.focus()
    return () => mq.removeEventListener('change', hide)
  }, [mobile])
  function open(panel: Panel) {
    setMobile(false)
    if (panel === 'search') setSearch('')
    setModal(panel)
  }
  function navigate(n: number, c = -1, s = -1) {
    setStockSort('sales')
    open(null)
    setPage(n)
    setChannel(c)
    setStatus(s)
    setQ('')
    setStockFilter(false)
    setScope(null)
    setCustPage(1)
    window.scrollTo(0, 0)
  }
  function changeRange(r: Range) {
    setRange(r)
    setCustPage(1)
    setScope(null)
  }
  function detail(o: Order) {
    setOrder(o.id)
    open('order')
  }
  function productDetail(i: number) {
    setProduct(i)
    setRestock('10')
    open('stock')
  }
  function customerDetail(i: number) {
    setCustomer(i)
    open('customer')
  }
  function rangeOrders(day: number, span: number) {
    navigate(1)
    setScope({ ...range, page })
    setRange({ from: day, to: Math.min(range.to, day + span - 1) })
  }
  function download() {
    const list = page === 1 ? shown : selected
    const inventoryCsv =
      '\ufeff상품,옵션,현재 재고,판매 수량,매출(원)\r\n' +
      (page === 2 ? inventory : stock)
        .map((p) => [p.name, p.variant, p.stock, p.sales, p.total].join(','))
        .join('\r\n')
    const anchor = document.createElement('a')
    anchor.href = URL.createObjectURL(
      new Blob([exportKind ? inventoryCsv : csv(list)], { type: 'text/csv;charset=utf-8;' }),
    )
    anchor.download =
      '모노하우스_' + (exportKind ? '상품' : '주문') + '_' + rangeText(range) + '.csv'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1000)
    open(null)
    notify('CSV 파일을 내보냈습니다.')
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobile(false)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open('search')
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const close = () => open(null)
  const panel = (title: string, body: ReactNode, drawer = false) => (
    <Dialog key={title} title={title} close={close} drawer={drawer}>
      {body}
    </Dialog>
  )
  const orderRow = (o: Order) => (
    <button key={o.id} className="result" onClick={() => detail(o)}>
      <img src={productImg(o.product)} alt="" />
      <span>
        <b>
          {o.id} · {customerName(o.customer)}
        </b>
        <small>
          {date(o.day)}　{products[o.product].name}
        </small>
      </span>
      <Status value={o.status} />
    </button>
  )
  const [compare, setCompare] = useState(true)
  const [weekly, setWeekly] = useState(false)
  const graphProps = { current: cur, before, range, metric, pick: setMetric }
  const orderResults = selected.filter((o) => matches(o, search)).slice(0, 5)
  const productResults = stock.filter((p) => p.name.includes(search.trim())).slice(0, 4)
  const buyerResults = search.trim()
    ? [...byCustomer.keys()].filter((id) => customerName(id).includes(search.trim())).slice(0, 4)
    : []
  const pageTitle = nav[page]
  const ranked = (
    <section className="panel ranking">
      <div className="panel-head">
        <h2>인기 상품</h2>
        <button className="view" onClick={() => navigate(2)}>
          전체 보기 <ChevronRight />
        </button>
      </div>
      {stock
        .filter((p) => p.sales > 0)
        .slice(0, 5)
        .map((p, i) => (
          <button key={p.id} className="rank" onClick={() => productDetail(p.id)}>
            <span className="rank-index">{i + 1}</span>
            <img src={productImg(p.id)} alt="" />
            <span className="product-name">{p.name}</span>
            <span className="sold">{num(p.sales)}개</span>
          </button>
        ))}
      {!revenue(selected) && <Empty />}
    </section>
  )
  return (
    <div
      className={
        'app' +
        (collapsed ? ' collapsed' : '') +
        (mobile ? ' mobile-open' : '') +
        (dense ? ' dense' : '')
      }
    >
      {mobile && (
        <button className="scrim" aria-label="메뉴 닫기" onClick={() => setMobile(false)} />
      )}
      <aside>
        <div className="side-top">
          <button aria-label="Flowdesk 홈" className="logo" onClick={() => navigate(0)}>
            <img src="./logo.svg" alt="" />
            <span>Flowdesk</span>
          </button>
          <button
            className="icon mobile-only"
            onClick={() => setMobile(false)}
            aria-label="메뉴 닫기"
          >
            <X />
          </button>
        </div>
        <nav aria-label="주 메뉴">
          <p className="group-name">워크스페이스</p>
          {nav.map((label, i) => {
            const Icon = icons[i]
            return (
              <button
                title={label}
                key={i}
                className="side-link"
                aria-current={page === i && channel === -1 ? 'page' : undefined}
                onClick={() => navigate(i)}
              >
                <Icon />
                <span>{label}</span>
                {i === 1 && pending.length > 0 && <b className="badge">{pending.length}</b>}
              </button>
            )
          })}
          <div className="rule" />
          <p className="group-name">판매 채널</p>
          {shortChannels.map((label, i) => (
            <button
              title={channels[i]}
              className="side-link"
              key={label}
              aria-current={channel === i ? 'page' : undefined}
              onClick={() => navigate(1, i)}
            >
              <Brand id={i} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <SectionLink label="도움말" Icon={CircleHelp} act={() => open('help')} />
          <SectionLink label="설정" Icon={Settings2} act={() => open('settings')} />
          <div className="rule" />
          <button className="profile" title="내 계정" onClick={() => open('account')}>
            <img src="./profile.webp" alt="" />
            <span>
              <b>김민재</b>
              <small>스토어 관리자</small>
            </span>
            <Chevrons />
          </button>
        </div>
      </aside>
      <div className="workspace" inert={mobile}>
        <header>
          <button
            className="icon desktop-only"
            aria-label={collapsed ? '사이드바 펼치기' : '사이드바 접기'}
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            className="icon mobile-only"
            onClick={() => setMobile(true)}
            aria-label="메뉴 열기"
          >
            <Menu />
          </button>
          <i className="divider" />
          <button className="store" onClick={() => open('account')}>
            <span className="monogram">M</span>모노하우스
          </button>
          <ChevronRight className="crumb" size={14} />
          <span className="crumb">{pageTitle}</span>
          <div className="spacer" />
          <button className="global" aria-label="통합 검색" onClick={() => open('search')}>
            <Search />
            <span>주문, 상품, 고객 검색</span>
            <kbd>⌘ K</kbd>
          </button>
          <button className="icon bell" aria-label="알림" onClick={() => open('alerts')}>
            <Bell />
            {!!(pending.length + low.length) && <i />}
          </button>
        </header>
        <main>
          <div className="page-head">
            <h1>{pageTitle}</h1>
            <div className="actions">
              <DateFilter value={range} apply={changeRange} />
              <button
                className="btn primary"
                aria-label="내보내기"
                onClick={() => {
                  setExportKind(page === 2 ? 1 : 0)
                  open('export')
                }}
              >
                <Download />
                <span>내보내기</span>
              </button>
            </div>
          </div>
          {scope && (
            <div className="return">
              <button
                onClick={() => {
                  navigate(scope.page)
                  setRange({ from: scope.from, to: scope.to })
                }}
              >
                <ArrowRight size={14} /> {rangeText(scope)} 추이로 돌아가기
              </button>
            </div>
          )}
          {(page === 0 || page === 4) && (
            <>
              <Indicators {...graphProps} />
              <div className="split charts">
                <Trend
                  key={range.from + '-' + range.to}
                  {...graphProps}
                  weekly={weekly}
                  setWeekly={setWeekly}
                  compare={compare}
                  setCompare={setCompare}
                  openDay={rangeOrders}
                />
                <Channels rows={selected} select={(i) => navigate(1, i)} />
              </div>
              {page === 0 ? (
                <div className="split lists">
                  <section className="panel latest">
                    <OrderTable rows={selected} open={detail} more={() => navigate(1)} />
                  </section>
                  {ranked}
                </div>
              ) : (
                <section className="panel listing">
                  <div className="panel-head">
                    <h2>판매 채널 실적</h2>
                    <span className="small muted">비교 기간　{rangeText(prev)}</span>
                  </div>
                  <div className="table-scroll">
                    <table className="performance">
                      <thead>
                        <tr>
                          {[
                            '판매 채널',
                            '매출',
                            '이전 매출',
                            '주문 수',
                            '방문 수',
                            '구매 전환율',
                          ].map((s) => (
                            <th key={s}>{s}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {channels.map((s, i) => {
                          const stats = aggregate(selected, range, i)
                          return (
                            <tr key={s} onClick={() => navigate(1, i)}>
                              <td>
                                <button className="row-product">
                                  <Brand id={i} />
                                  {s}
                                </button>
                              </td>
                              <td data-label="매출">{won(stats.numbers[0])}</td>
                              <td data-label="이전 매출">
                                {won(revenue(filterRange(data, prev, i)))}
                              </td>
                              <td data-label="주문 수">{stats.numbers[1]}건</td>
                              <td data-label="방문 수">{num(stats.sessions)}회</td>
                              <td data-label="구매 전환율">{stats.numbers[3].toFixed(2)}%</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </>
          )}
          {page > 0 && page < 4 && (
            <section className="panel listing">
              <div className="tools">
                <SearchInput
                  q={q}
                  update={(v) => {
                    setQ(v)
                    setCustPage(1)
                  }}
                  hint={['', '주문번호, 상품, 주문자 검색', '상품명 검색', '고객명 검색'][page]}
                />
                {page === 1 && (
                  <>
                    <select
                      aria-label="판매 채널"
                      value={channel}
                      onChange={(e) => setChannel(+e.target.value)}
                    >
                      <option value={-1}>전체 채널</option>
                      {channels.map((s, i) => (
                        <option value={i} key={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="주문 상태"
                      value={status}
                      onChange={(e) => setStatus(+e.target.value)}
                    >
                      <option value={-1}>전체 상태</option>
                      {states.map((s, i) => (
                        <option value={i} key={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                {page === 2 && (
                  <>
                    <button
                      className={'btn ' + (stockFilter ? 'selected' : '')}
                      aria-pressed={stockFilter}
                      onClick={() => setStockFilter(!stockFilter)}
                    >
                      <Filter />
                      재고 부족 {low.length}
                    </button>
                    <select
                      aria-label="상품 정렬"
                      value={stockSort}
                      onChange={(e) => setStockSort(e.target.value)}
                    >
                      <option value="sales">판매량순</option>
                      <option value="total">매출순</option>
                      <option value="stock">재고 적은 순</option>
                    </select>
                  </>
                )}
                <span className="muted small">
                  {page === 1
                    ? num(shown.length) + '건'
                    : page === 2
                      ? inventory.length + '개'
                      : buyers.length + '명'}
                </span>
              </div>
              {page === 1 && (
                <OrderTable
                  key={[status, channel, q, range.from, range.to].join('/')}
                  rows={shown}
                  open={detail}
                  reset={() => navigate(1)}
                />
              )}
              {page === 2 && (
                <>
                  <div className="table-scroll">
                    <table className="inventory">
                      <thead>
                        <tr>
                          <th>상품명</th>
                          <th>옵션</th>
                          <th>판매가</th>
                          <th>판매 수량</th>
                          <th>총 매출</th>
                          <th>현재 재고</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inventory.map((p) => (
                          <tr key={p.id} onClick={() => productDetail(p.id)}>
                            <td>
                              <button className="row-product">
                                <img src={productImg(p.id)} alt="" />
                                {p.name}
                              </button>
                            </td>
                            <td>{p.variant}</td>
                            <td>{won(p.price)}</td>
                            <td>{p.sales}개</td>
                            <td>{won(p.total)}</td>
                            <td>
                              <span className={p.stock <= stockLimit ? 'error' : ''}>
                                {p.stock}개 {p.stock <= stockLimit ? '· 부족' : ''}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!inventory.length && <Empty reset={() => navigate(2)} />}
                </>
              )}
              {page === 3 && (
                <>
                  <div className="table-scroll">
                    <table className="customers">
                      <thead>
                        <tr>
                          <th>고객명</th>
                          <th>고객 번호</th>
                          <th>주문 수</th>
                          <th>결제 금액</th>
                          <th>최근 주문</th>
                        </tr>
                      </thead>
                      <tbody>
                        {buyers.slice((custPage - 1) * 10, custPage * 10).map((b) => (
                          <tr key={b.id} onClick={() => customerDetail(b.id)}>
                            <td>
                              <button className="order-link">{b.name}</button>
                            </td>
                            <td>CU-{b.id + 1200}</td>
                            <td>{b.count}건</td>
                            <td>{won(b.total)}</td>
                            <td>{date(b.last.day, true)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!buyers.length ? (
                    <Empty reset={() => navigate(3)} />
                  ) : (
                    <Pager
                      total={Math.ceil(buyers.length / 10)}
                      page={custPage}
                      set={setCustPage}
                    />
                  )}
                </>
              )}
            </section>
          )}
          <footer>모노하우스 · 2026.06.30 18:00 기준 시연 데이터</footer>
        </main>
      </div>
      {modal === 'order' &&
        order &&
        panel(
          '주문 상세',
          <OrderDetail
            order={order}
            advance={() => setChanges({ ...changes, [order.id]: order.status + 1 })}
          />,
          true,
        )}
      {modal === 'customer' &&
        panel(
          customerName(customer) + ' 님의 주문',
          <>
            <p className="notice">
              {rangeText(range)} · CU-{customer + 1200}
            </p>
            {byCustomer.get(customer)?.map(orderRow)}
          </>,
          true,
        )}
      {modal === 'stock' &&
        panel(
          '상품 상세',
          <>
            <div className="detail-item">
              <img src={productImg(product)} alt="" />
              <div>
                <h3>{found.name}</h3>
                {found.variant} · {won(found.price)}
              </div>
            </div>
            <p className="muted small">{rangeText(range)}</p>
            <dl>
              <div>
                <dt>판매 수량</dt>
                <dd>{found.sales}개</dd>
              </div>
              <div>
                <dt>총 매출</dt>
                <dd>{won(found.total)}</dd>
              </div>
              <div>
                <dt>현재 재고</dt>
                <dd>{found.stock}개</dd>
              </div>
            </dl>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setExtra({ ...extra, [product]: (extra[product] || 0) + Number(restock) })
                close()
                notify(found.name + ' ' + restock + '개 입고 완료')
              }}
            >
              <label className="field">
                입고 수량
                <input
                  type="number"
                  min={1}
                  max={999}
                  required
                  value={restock}
                  onChange={(e) => setRestock(e.target.value)}
                />
              </label>
              <button className="btn primary full">입고 처리</button>
            </form>
            <p className="notice">
              현재 재고는 조회 기간과 관계없이 표시합니다. 모의 입고만 처리됩니다.
            </p>
          </>,
          true,
        )}
      {modal === 'alerts' &&
        panel(
          '알림',
          <>
            <p className="notice">2026년 6월 30일 기준 · 전체 스토어</p>
            {pending.length > 0 && (
              <button
                className="result"
                onClick={() => {
                  navigate(1, -1, 0)
                  setRange(defaultRange)
                }}
              >
                <ShoppingBag />
                <span>
                  <b>새 주문 {pending.length}건</b>
                  <small>결제가 완료된 주문을 확인하세요.</small>
                </span>
                <ChevronRight />
              </button>
            )}
            {low.map((p) => (
              <button className="result" key={p.id} onClick={() => productDetail(p.id)}>
                <img src={productImg(p.id)} alt="" />
                <span>
                  <b>{p.name}</b>
                  <small>재고 부족 · {p.stock}개 남음</small>
                </span>
                <ChevronRight />
              </button>
            ))}
            {!pending.length && !low.length && <p>확인할 알림이 없습니다.</p>}
          </>,
          true,
        )}
      {modal === 'search' &&
        panel(
          '통합 검색',
          <>
            <SearchInput q={search} update={setSearch} hint="주문번호, 상품명, 고객명" focus />
            <p className="notice">주문과 고객은 {rangeText(range)} 기준입니다.</p>
            {productResults.length > 0 && <h3 className="category">상품</h3>}
            {productResults.map((p) => (
              <button className="result" key={p.id} onClick={() => productDetail(p.id)}>
                <img src={productImg(p.id)} alt="" />
                <span>{p.name}</span>
                <ChevronRight />
              </button>
            ))}
            {buyerResults.length > 0 && <h3 className="category">고객</h3>}
            {buyerResults.map((i) => (
              <button className="result" key={i} onClick={() => customerDetail(i)}>
                <Users />
                <span>{customerName(i)}</span>
                <ChevronRight />
              </button>
            ))}
            {orderResults.length > 0 && <h3 className="category">최근 주문</h3>}
            {orderResults.map(orderRow)}
            {!orderResults.length && !buyerResults.length && !productResults.length && (
              <Empty reset={() => setSearch('')} />
            )}
          </>,
        )}
      {modal === 'export' &&
        panel(
          'CSV 내보내기',
          <>
            <p className="notice">{rangeText(range)} · 현재 목록에 적용된 필터를 반영합니다.</p>
            {['주문 내역', '상품별 매출 및 현재 재고'].map((s, i) => (
              <button
                key={s}
                className={'choice ' + (exportKind === i ? 'selected' : '')}
                onClick={() => setExportKind(i)}
                aria-pressed={exportKind === i}
              >
                {s}　
                {i
                  ? (page === 2 ? inventory : stock).length
                  : (page === 1 ? shown : selected).length}
                건{exportKind === i && <Check />}
              </button>
            ))}
            <button className="btn primary full" onClick={download}>
              <Download />
              CSV 다운로드
            </button>
          </>,
        )}
      {modal === 'account' &&
        panel(
          '스토어 계정',
          <>
            <div className="detail-item">
              <img className="avatar" src="./profile.webp" alt="" />
              <div>
                <h3>김민재</h3>모노하우스 · 스토어 관리자
              </div>
            </div>
            <button className="btn full" onClick={() => open('settings')}>
              대시보드 설정
            </button>
          </>,
        )}
      {modal === 'settings' &&
        panel(
          '설정',
          <>
            <label className="choice">
              표의 행 간격 좁게
              <input type="checkbox" checked={dense} onChange={(e) => setDense(e.target.checked)} />
            </label>
            <p className="notice">
              이 브라우저에서 변경한 주문 상태와 입고 수량을 모두 처음으로 되돌립니다.
            </p>
            <button
              className="btn full"
              onClick={() => {
                setChanges({})
                setExtra({})
                close()
                notify('시연 데이터를 초기화했습니다.')
              }}
            >
              시연 데이터 초기화
            </button>
          </>,
        )}
      {modal === 'help' &&
        panel(
          '도움말',
          <div className="help">
            <h3>기간과 지표</h3>
            <p>
              상단 날짜에서 최대 30일을 선택하세요. 지표를 누르면 추이 그래프가 바뀝니다. 증감률은
              직전 동일 일수 대비 변화입니다.
            </p>
            <h3>주문 확인</h3>
            <p>
              그래프의 날짜나 채널별 매출을 누르면 해당 주문을 볼 수 있습니다. 주문 관리 옆 숫자는
              전체 결제 완료 건수입니다.
            </p>
            <h3>매출과 전환율</h3>
            <p>
              취소 건은 매출과 주문 수에서 제외합니다. 평균 주문 금액은 총 매출을 주문 수로 나눈
              값입니다. 구매 전환율은 방문 횟수 대비 주문 건수입니다.
            </p>
            <h3>데이터 범위</h3>
            <p>
              2026년 6월 30일 기준 가상 스토어입니다. 재고가 10개 이하인 상품은 알림에 표시됩니다.
              설정에서 시연 데이터를 초기화할 수 있습니다.
            </p>
          </div>,
        )}
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
        </div>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)

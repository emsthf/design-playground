export const products = [
  { name: '루미 테이블 램프', variant: '오렌지', price: 89000, stock: 36 },
  { name: '포커스 무선 헤드폰', variant: '그래파이트', price: 159000, stock: 7 },
  { name: '아크 라운지 체어', variant: '올리브', price: 128000, stock: 18 },
  { name: '웨이브 블루투스 스피커', variant: '실버', price: 79000, stock: 42 },
  { name: '우드 라운드 스툴', variant: '월넛', price: 68000, stock: 4 },
  { name: '포인트 월 클락', variant: '코발트', price: 49000, stock: 22 },
  { name: '데일리 머그', variant: '아이보리', price: 24000, stock: 93 },
  { name: '에어 데스크 팬', variant: '블랙', price: 59000, stock: 15 },
]
export const channels = ['자사몰', '네이버 스마트스토어', '쿠팡', '오늘의집']
export const shortChannels = ['자사몰', '스마트스토어', '쿠팡', '오늘의집']
export const colors = ['#3569f6', '#20c5ac', '#ffad4d', '#9682f7']
export const states = ['결제 완료', '배송 준비', '배송 중', '배송 완료', '주문 취소']
export type Order = {
  id: string
  day: number
  time: string
  customer: number
  product: number
  channel: number
  status: number
  amount: number
  qty: number
}
export type Range = { from: number; to: number }
export type Changes = Record<string, number>
export const end = 91 // 2026-06-30
export const num = (n: number) => n.toLocaleString('ko-KR')
export const won = (n: number) => '₩' + num(n)
export const compact = (n: number) => (n >= 10000 ? num(Math.round(n / 10000)) + '만' : num(n))
export function date(day: number, long = false) {
  const d = new Date(Date.UTC(2026, 3, day))
  return [long ? d.getUTCFullYear() : null, d.getUTCMonth() + 1, d.getUTCDate()]
    .filter(Boolean)
    .map((v) => ('' + v).padStart(2, '0'))
    .join('.')
}
export const dayString = (d: number) => date(d, true).replaceAll('.', '-')
export const dayNumber = (s: string) =>
  Math.round((Date.parse(s) - Date.UTC(2026, 3, 0)) / 86400000)
export const days = ({ from, to }: Range) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)
export const previous = ({ from, to }: Range) => ({ from: from - (to - from + 1), to: from - 1 })
export const rangeText = ({ from, to }: Range) =>
  from === to ? date(from, true) : date(from, true) + ' – ' + date(to)
export const customerName = (id: number) =>
  '김이박최정한장강오윤서임송신권유'[id % 16] +
  [
    '서연',
    '민준',
    '지우',
    '도현',
    '준호',
    '유진',
    '예린',
    '시우',
    '예진',
    '수현',
    '하은',
    '승민',
    '지민',
    '은우',
    '지훈',
    '채원',
    '예은',
    '현우',
    '민지',
    '지은',
    '준영',
    '수빈',
    '윤서',
    '건우',
  ][Math.floor(id / 16)]
export const productImg = (i: number) => './products/' + i + '.webp'

// A fixed seed keeps every view, export and test on the same snapshot.
function makeSnapshot() {
  let seed = 244
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const sample = (cutoffs: number[]) => {
    const r = rand()
    return cutoffs.findIndex((c) => r < c)
  }
  const counts = [
    11, 14, 12, 16, 19, 17, 13, 15, 17, 23, 20, 14, 16, 19, 18, 22, 26, 23, 18, 19, 16, 20, 23, 22,
    28, 25, 21, 24, 30, 29,
  ]
  const orders: Order[] = []
  const visits: number[][] = [[]]
  for (let day = 1; day <= end; day++) {
    const last = day > end - 30
    const count = last
      ? counts[day - (end - 29)]
      : Math.floor(7 + day / 10 + rand() * 9 + 2 * Math.sin(day * 0.89))
    const sessions = Math.round(count * (last ? 29 : 32) * (0.8 + rand() * 0.44))
    visits.push([0.46, 0.28, 0.16, 0.1].map((share) => Math.round(sessions * share)))
    for (let j = 0; j < count; j++) {
      const channel = sample([0.46, 0.74, 0.9, 1])
      const product = sample(
        last
          ? [0.238, 0.427, 0.57, 0.7, 0.805, 0.88, 0.946, 1]
          : [0.22, 0.47, 0.64, 0.74, 0.8, 0.88, 0.94, 1],
      )
      const qty = rand() < 0.08 ? 2 : 1
      const age = end - day
      const status =
        rand() < 0.024
          ? 4
          : age === 0
            ? sample([0.36, 0.68, 0.97, 1])
            : age === 1
              ? sample([0.06, 0.37, 1])
              : age < 4
                ? sample([0, 0, 0.52, 1])
                : 3
      const min = 8 * 60 + Math.floor(((j + rand()) / count) * (age === 0 ? 600 : 915))
      const time = Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0')
      orders.push({
        id: '#FD' + (8201 + orders.length),
        day,
        time,
        channel,
        product,
        qty,
        status,
        amount: products[product].price * qty,
        customer: Math.floor(rand() * 384),
      })
    }
  }
  return { orders: orders.reverse(), visits }
}
export const { orders, visits } = makeSnapshot()
export const filterRange = (rows: Order[], r: Range, channel = -1) =>
  rows.filter((o) => o.day >= r.from && o.day <= r.to && (channel < 0 || o.channel === channel))
export const revenue = (rows: Order[]) =>
  rows.reduce((s, o) => s + (o.status === 4 ? 0 : o.amount), 0)
export const units = (rows: Order[]) => rows.reduce((s, o) => s + (o.status === 4 ? 0 : o.qty), 0)
export function aggregate(rows: Order[], r: Range, channel = -1) {
  const totals = days(r).map((day) => ({
    sales: 0,
    count: 0,
    sessions: channel < 0 ? visits[day].reduce((a, b) => a + b, 0) : visits[day][channel],
  }))
  for (const order of filterRange(rows, r, channel)) {
    if (order.status === 4) continue
    const point = totals[order.day - r.from]
    point.sales += order.amount
    point.count++
  }
  // Recompute ratios from each period's counts, including a partial last week.
  function summarize(points: typeof totals) {
    const sales = points.reduce((s, t) => s + t.sales, 0)
    const count = points.reduce((s, t) => s + t.count, 0)
    const sessions = points.reduce((s, t) => s + t.sessions, 0)
    return {
      sessions,
      numbers: [sales, count, count ? Math.round(sales / count) : 0, (count / sessions) * 100],
    }
  }
  return {
    ...summarize(totals),
    series: totals.map((t) => summarize([t]).numbers),
    weekly: Array.from(
      { length: Math.ceil(totals.length / 7) },
      (_, i) => summarize(totals.slice(i * 7, i * 7 + 7)).numbers,
    ),
  }
}
export const metrics = ['총 매출', '주문 수', '평균 주문 금액', '구매 전환율']
export const format = (n: number, m: number) =>
  m === 3 ? n.toFixed(2) + '%' : m === 1 ? num(n) + '건' : won(n)
export const rate = (a: number, b: number) => (b ? ((a - b) / b) * 100 : null)
export function csv(rows: Order[]) {
  const lines = [
    ['주문번호', '날짜', '시간', '구매자', '상품명', '수량', '판매 채널', '주문 금액(원)', '상태'],
    ...rows.map((o) => [
      o.id,
      date(o.day, true),
      o.time,
      customerName(o.customer),
      products[o.product].name,
      o.qty,
      channels[o.channel],
      o.amount,
      states[o.status],
    ]),
  ]
  return '\ufeff' + lines.map((row) => row.join(',')).join('\r\n')
}

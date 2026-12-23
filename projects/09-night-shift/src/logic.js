export const products = [
  ['rice', '참치 삼각김밥', 1500, '간편식'],
  ['noodle', '매콤 컵라면', 1800, '라면 진열대'],
  ['milk', '딸기우유', 1400, '냉장고'],
  ['chips', '감자칩', 1700, '과자 진열대'],
  ['coffee', '아이스 커피', 2000, '커피 머신'],
  ['soda', '소다', 1200, '냉장고'],
]
export const guests = [
  [
    '유진',
    '비가 꽤 오네요. 혹시 우산도 팔아요?',
    '제 우산 빌려 가실래요?',
    '내일 꼭 돌려드릴게요!',
    [1, 0],
  ],
  [
    '민호',
    '이 근처에 밤새 작업할 곳이 있을까요?',
    '창가 자리는 편히 쓰세요.',
    '여기서 마감할 수 있겠네요!',
    [4, 3],
  ],
  ['소라', '매일 이 시간에 고양이가 찾아오네요.', '이름은 달이예요.', '달이야, 내일 또 보자!', [2, 0]],
  [
    '도윤',
    '막차가 끊겼어요. 첫차는 언제 올까요?',
    '첫차까진 잠깐 쉬어 가세요.',
    '덕분에 마음이 놓여요.',
    [5, 1],
  ],
  [
    '해나',
    '야간 근무도 이제 거의 끝나 가죠?',
    '우리 둘 다 조금만 더 힘내요!',
    '아침이 기다려져요.',
    [4, 0, 2],
  ],
  [
    '지우',
    '오늘은 구름에 가려서 달이 안 보여요.',
    '간판에도 작은 달이 있어요.',
    '정말이네요! 달을 찾았어요.',
    [3, 5],
  ],
  [
    '우진',
    '아침 연습 끝나고 먹을 간식이에요.',
    '무대에 서는 날 응원하러 갈게요.',
    '제일 앞자리 비워 둘게요!',
    [2, 3, 1],
  ],
  [
    '보라',
    '밤에 일하면 외롭지 않아요?',
    '여기 오시는 분들 덕에 괜찮아요.',
    '그럼 자주 들러야겠어요.',
    [1, 4],
  ],
]
export const upgrades = [
  ['신형 스캐너', '상품을 한 번에 스캔', 18000],
  ['확장 진열대', '모든 상품 보관량 +3', 22000],
  ['따뜻한 조명', '손님 대기 시간 50% 증가', 26000],
]
export const money = (n) => n.toLocaleString('ko-KR') + '원'
export const pad = (n) => String(n).padStart(2, '0')
export const time = (m) => pad(Math.floor(m / 60)) + ':' + pad(Math.floor(m % 60))
export const total = (items) => items.reduce((sum, i) => sum + products[i][2], 0)
export const cap = (s) => (s.upgrades.includes(1) ? 9 : 6)
export const target = (s) => Math.min(45000, 25000 + 5000 * (s.day - 1))
export const goal = (s) => Math.min(11, 6 + s.day)
export const order = (s) => s.queue[0]?.items || []
export const missing = (s) => order(s).filter((i) => s.stock[i] <= 0)
export const objectives = (s) => [
  ['손님 응대', s.served, goal(s), '명'],
  ['매출 달성', s.sales, target(s), '원'],
  ['상품 채우기', s.filled, 3, '회'],
  ['고양이 달이 만나기', Number(s.cat), 1, '회'],
]
export const achieved = (s) => objectives(s).filter(([, n, max]) => n >= max).length
export const cost = (s) => s.filled * 300
export const earnings = (s) => Math.max(0, s.sales + achieved(s) * 1500 + jobBonus(s) - cost(s))
export const patience = (s) => (s.upgrades.includes(2) ? 135 : 90)
export function create(previous) {
  const day = (previous?.day || 0) + 1
  const s = {
    day,
    minutes: 0,
    started: false,
    closed: false,
    served: 0,
    sales: 0,
    hearts: 5,
    filled: 0,
    missed: 0,
    cat: false,
    umbrella: previous?.umbrella || false,
    jobs: [],
    queue: [],
    arrivals: 0,
    arrival: 20,
    entries: [],
    bank: previous?.bank || 0,
    upgrades: previous?.upgrades.slice() || [],
    visits: { ...previous?.visits },
  }
  s.stock = [cap(s), cap(s) - 1, 4, 3, 3, 2]
  arrive(s)
  return s
}
export function arrive(s) {
  const id = (s.arrivals + 2 * (s.day - 1)) % guests.length
  const items = [...guests[id][4]]
  if (s.arrivals >= guests.length) items.reverse()
  s.queue.push({ id, items, wait: 0, seq: s.arrivals++ })
}
export function advance(s, m) {
  if (!s.started || s.closed) return
  s.minutes = Math.min(360, s.minutes + m)
  if (s.minutes >= 360) {
    s.closed = true
    s.bank += earnings(s)
    return 'end'
  }
  if (s.queue.length && (s.queue[0].wait += m) >= patience(s)) {
    s.hearts = Math.max(0, s.hearts - 1)
    s.missed++
    s.queue.shift()
    return 'left'
  }
  if (s.minutes >= s.arrival && s.queue.length < 3 && s.minutes < 350) {
    arrive(s)
    s.arrival = s.minutes + Math.max(17, 27 - s.day * 2) + (s.arrivals % 3) * 2
    return 'arrival'
  }
}
export function restock(s, i) {
  if (s.closed || s.stock[i] >= cap(s)) return false
  s.filled++
  s.stock[i] = cap(s)
  return true
}
export function sell(s, change, talked) {
  const items = order(s)
  const amount = total(items)
  if (s.closed || !amount || missing(s).length || payment(amount) - amount !== change) return false
  const { id } = s.queue.shift()
  for (const i of items) s.stock[i]--
  s.served++
  s.sales += amount
  s.visits[id] = (s.visits[id] || 0) + 1
  if (id === 0 && talked) s.umbrella = true
  if (talked) s.hearts = Math.min(5, s.hearts + 1)
  s.entries.unshift({ id, amount, at: time(s.minutes), talked })
  return true
}
export const payment = (n) => (n >= 5000 ? 10000 : 5000)
export function buy(s, i) {
  const fee = upgrades[i]?.[2]
  if (!s.closed || s.upgrades.includes(i) || !fee || s.bank < fee) return false
  s.bank -= fee
  s.upgrades.push(i)
  return true
}
const secondVisits = [
  ['지난번 그 우산, 덕분에 잘 썼어요!', '돌아오는 길은 비가 덜 오네요.', '마음까지 따뜻했어요.'],
  ['마감 끝났어요! 첫 원고가 실렸대요.', '창가 자리의 기운이 좋죠?', '다음 글도 여기서 쓸게요.'],
  ['달이가 오늘은 저한테 먼저 왔어요.', '단골인 걸 알아보나 봐요.', '자주 보러 와야겠어요!'],
  ['오늘은 첫차 대신 밤 산책을 택했어요.', '골목 끝 벚꽃이 예쁘더라고요.', '고마워요. 들러 볼게요.'],
  ['퇴근길에 또 들러요. 저 기억하시죠?', '오늘도 수고 많았어요.', '따뜻한 커피 한 잔이 생각났어요.'],
  ['구름 사이로 달이 살짝 보이네요.', '다음엔 같이 소원도 빌어요.', '좋아요! 맑은 날 봬요.'],
  ['드디어 첫 공연 날짜가 잡혔어요.', '정말 잘됐네요. 축하해요!', '열심히 준비할게요!'],
  ['또 왔어요. 오늘은 좀 어때요?', '덕분에 외롭지 않아요.', '가끔 안부 물으러 올게요.'],
]
export function conversation(s, id) {
  const visitor = guests[id]
  return s.visits[id] && (id !== 0 || s.umbrella) ? [visitor[0], ...secondVisits[id]] : visitor
}
export const events = [
  [38, '바닥 청소', '입구에 빗물이 고였어. 닦아 두자!'],
  [134, '새벽 배송', '입구에 배송 상자가 도착했어!'],
  [255, '바닥 청소', '발자국이 남았네. 바닥을 닦아야지.'],
]
export function activeEvent(s) {
  return events.findIndex(([at], i) => s.minutes >= at && !s.jobs.includes(i))
}
export const jobBonus = (s) => s.jobs.length * 1000
export function finishJob(s, id) {
  if (s.closed || id < 0 || id !== activeEvent(s)) return false
  s.jobs.push(id)
  if (id === 1) s.stock = s.stock.map((n) => Math.min(cap(s), n + 2))
  return true
}

// Validate the persisted game before using prices, names or entries in the HUD.
export function validSave(s) {
  const count = (n) => Number.isSafeInteger(n) && n >= 0
  const ids = (list, max) => Array.isArray(list) && list.every((i) => count(i) && i < max)
  if (
    !s ||
    !Number.isFinite(s.minutes) ||
    s.minutes < 0 ||
    s.minutes > 360 ||
    !Number.isFinite(s.arrival)
  )
    return false
  if (
    ![s.day, s.served, s.sales, s.filled, s.arrivals, s.missed, s.bank, s.hearts].every(count) ||
    s.day < 1 ||
    s.hearts > 5
  )
    return false
  if (
    !ids(s.stock, 10) ||
    s.stock.length !== products.length ||
    !ids(s.upgrades, upgrades.length) ||
    !ids(s.jobs, events.length)
  )
    return false
  if (
    !Array.isArray(s.queue) ||
    s.queue.length > 3 ||
    !s.queue.every(
      (q) =>
        q &&
        count(q.id) &&
        guests[q.id] &&
        count(q.seq) &&
        Number.isFinite(q.wait) &&
        ids(q.items, products.length) &&
        q.items.length,
    )
  )
    return false
  if (
    !Array.isArray(s.entries) ||
    !s.entries.every(
      (e) =>
        e &&
        count(e.id) &&
        guests[e.id] &&
        count(e.amount) &&
        typeof e.at === 'string' &&
        /^0[0-6]:[0-5]\d$/.test(e.at),
    )
  )
    return false
  return s.visits && typeof s.visits === 'object' && Object.values(s.visits).every(count)
}

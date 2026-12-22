export const stays = [
  {
    name: '온림',
    en: 'Onlim',
    region: '강원',
    city: '평창',
    area: '봉평면',
    type: '풀빌라',
    price: 380000,
    max: 4,
    rooms: 2,
    x: 128.39,
    y: 37.61,
    intro: '소나무 사이로 열리는 물의 정원',
    copy: '낮은 처마를 따라 걸으면 거실 끝에서 숲과 수영장이 이어집니다. 해가 산 너머로 기울 무렵에는 나무 데크에 앉아 물 위에 비치는 능선을 바라보세요.',
    features: ['숲 전망', '수영장', '테라스', '스피커'],
    views: ['숲과 야외 수영장', '침실', '거실과 테라스'],
  },
  {
    name: '해온',
    en: 'Haeon',
    region: '제주',
    city: '한림',
    area: '협재리',
    type: '독채',
    price: 290000,
    max: 2,
    rooms: 1,
    x: 126.24,
    y: 33.39,
    intro: '돌담 너머 첫 파도 소리',
    copy: '바다와 맞닿은 낮은 돌담 안에 두 사람을 위한 집을 지었습니다. 아침에는 침대에서 파도를 보고 오후에는 햇살이 스며드는 둥근 욕조에서 몸을 녹입니다.',
    features: ['오션뷰', '자쿠지', '정원', '웰컴 티'],
    views: ['바다 쪽 외관', '원형 자쿠지', '바다를 향한 침실'],
  },
  {
    name: '소유재',
    en: 'Soyujae',
    region: '경북',
    city: '경주',
    area: '황남동',
    type: '한옥',
    price: 260000,
    max: 4,
    rooms: 2,
    x: 129.21,
    y: 35.83,
    intro: '처마 아래로 스미는 푸른 저녁',
    copy: '한옥의 오래된 골격을 살리고 따뜻한 온돌과 침대를 들였습니다. 차를 우려 마당의 소나무를 바라보다가 청사초롱에 불이 켜질 무렵 골목 산책에 나서 보세요.',
    features: ['한옥', '정원', '다실', '웰컴 티'],
    views: ['해질녘 마당', '한옥 침실', '다실'],
  },
  {
    name: '호라이즌',
    en: 'Horizon',
    region: '강원',
    city: '강릉',
    area: '사천면',
    type: '스위트',
    price: 210000,
    max: 2,
    rooms: 1,
    x: 128.86,
    y: 37.84,
    intro: '침대에서 마주하는 동해의 수평선',
    copy: '창 하나를 가득 채우는 바다와 소나무, 그 앞의 두 자리. 이른 아침 햇빛을 가만히 받아들이는 침실과 편백 욕조가 있는 작은 스위트입니다.',
    features: ['오션뷰', '자쿠지', '스피커', '커피 머신'],
    views: ['거실에서 본 바다', '침실', '편백 욕조'],
  },
  {
    name: '포레 캐빈',
    en: 'Forêt Cabin',
    region: '경기',
    city: '양평',
    area: '서종면',
    type: '캐빈',
    price: 320000,
    max: 4,
    rooms: 2,
    x: 127.41,
    y: 37.58,
    intro: '나무 향이 가득한 삼각 지붕 아래',
    copy: '높은 삼각 지붕의 오두막은 숲으로 둘러싸여 있습니다. 장작 난로 옆 소파에 앉아 책을 읽고, 다락방 천창 아래에서 하루를 마무리합니다.',
    features: ['숲 전망', '벽난로', '테라스', '반려동물'],
    views: ['숲속 캐빈', '벽난로와 거실', '다락 침실'],
  },
  {
    name: '여백',
    en: 'Yeobaek',
    region: '서울',
    city: '종로',
    area: '가회동',
    type: '한옥',
    price: 240000,
    max: 3,
    rooms: 1,
    x: 126.98,
    y: 37.58,
    intro: '골목 끝 나무 한 그루를 품은 마당',
    copy: '도시 한가운데에서 나무문을 열면 단정한 자갈 마당이 나타납니다. 책장 옆 턴테이블에 좋아하는 레코드를 올리고 천천히 한 면을 다 들어 보세요.',
    features: ['한옥', '정원', '스피커', '다실'],
    views: ['마당과 한옥', '음악을 듣는 거실', '침실'],
  },
  {
    name: '아르코',
    en: 'Arco',
    region: '경남',
    city: '남해',
    area: '남면',
    type: '풀빌라',
    price: 420000,
    max: 6,
    rooms: 3,
    x: 127.91,
    y: 34.73,
    intro: '남해의 섬을 담은 아치 너머',
    copy: '나란히 놓인 선베드와 넓은 테이블이 있어 여럿이 머물기 좋은 바닷가 집입니다. 오후의 햇살은 아치 모양의 창을 지나 물 위에 긴 그림자를 만듭니다.',
    features: ['오션뷰', '수영장', '테라스', '반려동물'],
    views: ['수영장과 바다', '다이닝 룸', '침실'],
  },
].map((s, id) => ({ ...s, id, location: s.region + ' ' + s.city }))
export const groups = [
  { title: '숲이 가까운 집', tag: '숲 전망', id: 4, sub: '창을 열면 나무 향이 번지는 곳' },
  { title: '바다를 마주하는 아침', tag: '오션뷰', id: 3, sub: '수평선을 따라 길어지는 하루' },
  { title: '한옥의 시간', tag: '한옥', id: 2, sub: '마루에 앉아 계절을 읽는 집' },
]
export const photo = (s, i = 0) => './stays/' + s.id + '-' + i + '.webp'
export const won = (n) => n.toLocaleString('ko-KR') + '원'
export const defaults = { region: '', guests: 2, from: null, to: null, features: [], budget: 0 }
export const DAY = 86400000
// Integer day keys are independent of the browser timezone.
export const today = Math.floor((Date.now() + 9 * 3600000) / DAY)
export const asDate = (n) => new Date(n * DAY)
export const shortDate = (n) => {
  const d = asDate(n)
  return d.getUTCMonth() + 1 + '. ' + d.getUTCDate() + ' (' + '일월화수목금토'[d.getUTCDay()] + ')'
}
export const fullDate = (n) => asDate(n).getUTCFullYear() + '. ' + shortDate(n)
export const rangeName = ({ from, to }) =>
  from == null ? '날짜 선택' : shortDate(from) + ' – ' + shortDate(to)
export const daysBetween = (from, to) => Array.from({ length: to - from }, (_, i) => from + i)
export function busy(s, n, orders) {
  return (n + s.id * 9) % 31 === 0 || orders.some((b) => b.id === s.id && n >= b.from && n < b.to)
}
export function fits(s, { from, to, guests }, orders) {
  if (guests > s.max || guests < 1) return false
  if (from == null) return to == null
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < today ||
    to <= from ||
    to > today + 365
  )
    return false
  return !daysBetween(from, to).some((n) => busy(s, n, orders))
}
export function price(s, { from, to, guests }) {
  const nights = from == null ? 1 : to - from
  const extra = Math.max(guests - 2, 0) * 30000 * nights
  const weekend =
    from == null
      ? 0
      : daysBetween(from, to).filter((n) => [5, 6].includes(asDate(n).getUTCDay())).length
  const basic = s.price * nights
  return { nights, weekend, basic, extra, total: basic + extra + weekend * 40000 }
}
export function matches(s, q, orders) {
  return (
    (!q.region || s.region === q.region || s.location === q.region) &&
    fits(s, q, orders) &&
    (!q.budget || s.price + Math.max(q.guests - 2, 0) * 30000 <= q.budget) &&
    q.features.every((f) => s.features.includes(f))
  )
}

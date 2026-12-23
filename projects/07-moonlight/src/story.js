export const letters = [
  {
    id: 'rabbit',
    name: '소담',
    kind: '토끼',
    address: '달맞이 언덕',
    title: '한 자리가 비어 있어',
    body: [
      '오늘 언덕에 이사를 왔어. 짐을 다 풀고 나니까 제일 먼저 찻잔 두 개가 눈에 들어오더라.',
      '산딸기 차를 끓이면 창문 너머로 달콤한 냄새가 퍼져. 그때마다 옆집 친구를 부르고 싶은데, 막상 문 앞에 서면 귀 끝까지 빨개져.',
      '너라면 첫마디를 어떻게 건넬래?',
    ],
    end: '소담이가 찻잔 두 개를 들고 옆집 문을 두드렸어요. 두 집 사이로 난 풀밭에 작은 오솔길이 생기겠네요.',
    quick: '“차 한 잔 같이 마실래?” 하고 웃어 봐. 그 한마디면 충분할 거야.',
  },
  {
    id: 'squirrel',
    name: '토리',
    kind: '다람쥐',
    address: '참나무 골목',
    title: '깜빡한 곳에서 자란 것',
    body: [
      '작년 가을에 숨겨 둔 도토리를 아직도 못 찾았어. 나뭇잎 지도에다 또박또박 표시까지 해 뒀는데 말이야.',
      '그런데 오늘 발밑에서 아주 작은 참나무 하나를 봤어. 혹시 내 도토리가 여기서 잠을 자고 있었던 걸까?',
      '너도 잃어버린 게 다른 모습으로 돌아온 적 있어?',
    ],
    end: '토리는 지도에 그린 동그라미 옆에 조그만 잎을 그려 넣었어요. 오늘부터 매일 그 자리에 물을 주기로 했대요.',
    quick: '네가 잊어버린 도토리가 숲에겐 선물이 됐네. 그 나무 아래서 언젠가 만나자.',
  },
  {
    id: 'owl',
    name: '루루',
    kind: '부엉이',
    address: '별숲 꼭대기',
    title: '처음 날아 보는 밤',
    body: [
      '오늘은 혼자서 호수 건너편까지 날아가는 날이야. 낮부터 몇 번이나 날개를 펼쳤다 접었다 했는지 몰라.',
      '아무도 모르는 비밀 하나 알려 줄까? 난 부엉이인데도 가끔 밤이 무서워. 물에 비친 별들이 너무 멀어 보이거든.',
      '첫 날갯짓을 할 때 떠올릴 수 있게, 용기가 나는 말 하나만 적어 줄래?',
    ],
    end: '루루는 편지의 한 구절을 흥얼거리며 호수를 건넜어요. 돌아오는 길에는 물에 비친 자기 날개도 보았답니다.',
    quick: '멀리 있는 별 대신 바로 앞 반딧불이를 따라가 봐. 나는 여기서 네 편이 되어 줄게.',
  },
]
export const fox = { id: 'fox', name: '여울', kind: '여우', address: '달빛우체국' }
export const colors = [
  { label: '달빛 크림', light: '#fffae8', base: '#f2deb4', ink: '#623623' },
  { label: '꽃잎 분홍', light: '#fff3ee', base: '#efc6bd', ink: '#713830' },
  { label: '새벽 하늘', light: '#ecf8fa', base: '#b9d6de', ink: '#234660' },
]
export const stamps = ['달빛우체국', '초승달', '밤하늘', '우체국장 여울']
export const weather = ['맑은 밤', '비 오는 밤', '눈 내리는 밤']
export const characters = [...letters, fox]
export const artwork = (name) => './art/' + name + '.webp'
export const emptyDraft = (to) => ({ to: to?.name || '', body: '', from: '', color: 0, stamp: 0 })
export const initial = { read: [], saved: [], drafts: {}, stars: [] }
export const storageKey = 'moonlight.post.1'
export function load() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    return data &&
      Array.isArray(data.saved) &&
      Array.isArray(data.stars) &&
      Array.isArray(data.read) &&
      data.drafts
      ? data
      : initial
  } catch {
    return initial
  }
}
export function deliver(state, key, card) {
  const drafts = { ...state.drafts }
  delete drafts[key]
  return { ...state, drafts, saved: [card, ...state.saved] }
}
export function linesFor(text, width, measure) {
  const lines = []
  for (const line of text.replace(/\r/g, '').split('\n')) {
    let row = ''
    for (const ch of line) {
      if (row && measure(row + ch) > width) {
        lines.push(row)
        row = ''
      }
      row += ch
    }
    lines.push(row)
  }
  return lines
}
export function dateLabel(time) {
  const d = new Date(time)
  return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'
}

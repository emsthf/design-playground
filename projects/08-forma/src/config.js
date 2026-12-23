export const fabrics = [
  {
    name: '부클레',
    code: 'BC',
    extra: 0,
    info: '작은 고리가 모여 포근한 표면을 만듭니다. 부드러운 솔로 먼지를 털어 관리하세요.',
    colors: [
      ['아이보리', '#ede5d4'],
      ['오트밀', '#c7b69c'],
      ['모스 그린', '#777e4f'],
      ['포레스트', '#36483a'],
      ['테라코타', '#b55d3b'],
      ['머스타드', '#dba853'],
      ['슬레이트 블루', '#657c8f'],
      ['차콜', '#414142'],
    ],
  },
  {
    name: '리넨',
    code: 'LN',
    extra: 40000,
    info: '경사와 위사가 교차하는 가벼운 평직입니다. 오염 부위는 마른 천으로 가볍게 눌러 주세요.',
    colors: [
      ['스노우', '#efece5'],
      ['샌드', '#cebb9e'],
      ['세이지', '#9ca589'],
      ['올리브', '#676742'],
      ['클레이', '#bc7864'],
      ['허니', '#c98d44'],
      ['스카이', '#91a8b4'],
      ['잉크', '#334057'],
    ],
  },
  {
    name: '레더',
    code: 'LT',
    extra: 210000,
    info: '잔잔한 가죽결에 부드러운 광택이 맺힙니다. 직사광선을 피하고 전용 클리너로 닦아 주세요.',
    colors: [
      ['크림', '#e4d7c0'],
      ['카멜', '#b77443'],
      ['코냑', '#985335'],
      ['딥 올리브', '#474a37'],
      ['옥스블러드', '#783729'],
      ['에스프레소', '#4d322a'],
      ['네이비', '#253541'],
      ['블랙', '#282726'],
    ],
  },
]
export const finishes = [
  ['내추럴 오크', '#c99b69', 0],
  ['월넛', '#71503a', 60000],
  ['브러시드 스틸', '#d2d1cd', 100000],
  ['매트 블랙', '#31302e', 40000],
]
export const parts = {
  seat: { name: '기본 좌석', price: 840000, depth: 1000 },
  chaise: { name: '카우치', price: 1180000, depth: 1620 },
  stool: { name: '오토만', price: 540000, depth: 1000 },
  table: { name: '사이드 테이블', price: 380000, depth: 1000 },
}
export const layouts = [
  ['2인', ['seat', 'seat']],
  ['3인', ['seat', 'seat', 'seat']],
  ['카우치 L', ['chaise', 'seat', 'seat']],
  ['카우치 R', ['seat', 'seat', 'chaise']],
]
export const initial = {
  modules: layouts[3][1],
  fabric: 0,
  color: 2,
  legs: 1,
  left: true,
  right: true,
  pillows: 2,
}
export const price = (n) => '₩' + n.toLocaleString('ko-KR')
export const widthOf = (m) => (m === 'table' ? 440 : 880)
export const padding = 200
export function measure(d) {
  const width = d.modules.reduce((w, m) => w + widthOf(m), 0) + (d.left + d.right) * padding
  const depth = Math.max(...d.modules.map((m) => parts[m].depth))
  const height = d.modules.some((m) => m === 'seat' || m === 'chaise')
    ? 780
    : d.left || d.right
      ? 610
      : 420
  let x = -width / 2 + (d.left ? padding : 0)
  const slots = d.modules.map((key, i) => {
    const w = widthOf(key)
    const slot = { key, i, x: (x + w / 2) / 1000, w: w / 1000, depth: parts[key].depth / 1000 }
    x += w
    return slot
  })
  return { width, depth, height, slots }
}
export const hasBack = (m) => m === 'chaise' || m === 'seat'
export function quote(d) {
  const items = Object.entries(parts).map(([key, p]) => [
    p.name,
    d.modules.filter((m) => m === key).length,
    p.price,
  ])
  items.push(
    ['팔걸이', d.left + d.right, 180000],
    ['장식 쿠션', d.pillows, 70000],
    [
      fabrics[d.fabric].name + ' 마감',
      d.modules.filter((m) => m !== 'table').length,
      fabrics[d.fabric].extra,
    ],
    [finishes[d.legs][0] + ' 다리', 1, finishes[d.legs][2]],
  )
  const lines = items.filter(([, count, p]) => count && p)
  return { lines, total: lines.reduce((n, [, count, p]) => n + count * p, 0) }
}
export function change(d, patch) {
  const next = { ...d, ...patch }
  if (!next.modules.some(hasBack)) next.pillows = 0
  return next
}
export function move(list, from, to) {
  const copy = [...list]
  copy.splice(to, 0, ...copy.splice(from, 1))
  return copy
}
export function valid(d) {
  return (
    d &&
    Array.isArray(d.modules) &&
    d.modules.length >= 1 &&
    d.modules.length <= 5 &&
    d.modules.every((m) => Object.hasOwn(parts, m)) &&
    [d.fabric, d.color, d.legs, d.pillows].every(Number.isInteger) &&
    !!fabrics[d.fabric]?.colors[d.color] &&
    !!finishes[d.legs] &&
    [0, 1, 2].includes(d.pillows) &&
    typeof d.left === 'boolean' &&
    typeof d.right === 'boolean'
  )
}

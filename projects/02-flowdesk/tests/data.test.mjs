import test from 'node:test'
import assert from 'node:assert/strict'
import {
  aggregate,
  orders,
  channels,
  dayNumber,
  dayString,
  end,
  filterRange,
  previous,
  revenue,
  units,
  csv,
  days,
} from '../src/data.ts'

const june = { from: end - 29, to: end }
const rows = filterRange(orders, june)

test('조회 기간의 시작일과 종료일을 포함하고 같은 일수의 직전 기간을 비교한다', () => {
  assert.equal(dayString(june.from), '2026-06-01')
  assert.equal(dayString(june.to), '2026-06-30')
  assert.deepEqual(previous(june), { from: dayNumber('2026-05-02'), to: dayNumber('2026-05-31') })
  for (const n of days({ from: 1, to: end })) assert.equal(dayNumber(dayString(n)), n)
})

test('6월 매출과 주문 수에서 취소 건을 제외한다', () => {
  const paid = rows.filter((o) => o.status !== 4)
  assert.equal(rows.length, 590)
  assert.equal(paid.length, 576)
  const sales = paid.reduce((sum, o) => sum + o.amount, 0)
  assert.equal(sales, 58175000)
  assert.equal(
    units(rows),
    paid.reduce((sum, o) => sum + o.qty, 0),
  )
  const { numbers, sessions } = aggregate(orders, june)
  assert.deepEqual(numbers, [
    sales,
    paid.length,
    Math.round(sales / paid.length),
    (paid.length / sessions) * 100,
  ])
})

test('일별 매출과 채널별 매출 합계가 전체 매출과 일치한다', () => {
  const { series, numbers, sessions } = aggregate(orders, june)
  assert.equal(series.length, 30)
  assert.equal(
    series.reduce((sum, [v]) => sum + v, 0),
    numbers[0],
  )
  const byChannel = channels.map((_, i) => aggregate(orders, june, i))
  byChannel.forEach((stats, i) =>
    assert.equal(stats.numbers[0], revenue(filterRange(orders, june, i))),
  )
  assert.equal(
    byChannel.reduce((sum, t) => sum + t.numbers[0], 0),
    numbers[0],
  )
  assert.equal(
    byChannel.reduce((sum, t) => sum + t.sessions, 0),
    sessions,
  )
})

test('하루만 선택하거나 유효 주문이 없어도 집계한다', () => {
  const day = dayNumber('2026-05-01')
  const range = { from: day, to: day }
  const stats = aggregate(orders, range)
  assert.deepEqual(stats.series, [stats.numbers])
  assert.deepEqual(aggregate([{ ...orders[0], day, status: 4 }], range).numbers, [0, 0, 0, 0])
})

test('CSV에 한글 헤더와 필터링된 주문을 상태와 함께 담는다', () => {
  const subset = filterRange(orders, june, 1)
  const [head, ...lines] = csv(subset).split('\r\n')
  assert.ok(head.startsWith('\ufeff주문번호,날짜'))
  assert.equal(lines.length, subset.length)
  assert.ok(lines.every((line) => line.includes(',네이버 스마트스토어,')))
  assert.ok(lines.some((line) => line.endsWith('주문 취소')))
})

test('주별 전환율과 평균 주문 금액은 남은 이틀까지 해당 기간 합계로 계산한다', () => {
  const { weekly } = aggregate(orders, june)
  assert.equal(weekly.length, 5)
  weekly.forEach((metrics, i) => {
    const from = june.from + i * 7
    assert.deepEqual(metrics, aggregate(orders, { from, to: Math.min(from + 6, june.to) }).numbers)
  })
})

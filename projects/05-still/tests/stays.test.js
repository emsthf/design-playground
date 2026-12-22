import test from 'node:test'
import assert from 'node:assert/strict'
import { stays, defaults, DAY, today, daysBetween, busy, fits, matches, price } from '../src/data.js'

const s = stays[0]
const start = daysBetween(today, today + 10).find((n) => [0, 1, 2, 3].every((i) => !busy(s, n + i, [])))
const orders = [{ id: 0, from: start + 1, to: start + 3 }]
test('숙박 중인 날짜는 차단하고 같은 날 퇴실과 입실은 허용한다', () => {
  const range = (from, to) => fits(s, { ...defaults, from, to }, orders)
  assert.ok(range(start, start + 1))
  assert.ok(range(start + 3, start + 4))
  assert.ok(!range(start + 1, start + 2))
  assert.ok(!range(start, start + 4))
  assert.ok(!range(start + 2, start + 4))
})
test('예약 취소 후 빈방이 복구되고 다른 숙소에는 영향을 주지 않는다', () => {
  const q = { ...defaults, from: start + 1, to: start + 2 }
  assert.equal(fits(s, q, []), true)
  assert.equal(fits(s, q, orders), false)
  assert.equal(fits(stays[1], q, orders), fits(stays[1], q, []))
})
test('날짜 미정, 잘못된 범위와 예약 가능 기간을 구분한다', () => {
  assert.ok(fits(s, defaults, []))
  for (const [from, to] of [
    [today - 1, today],
    [start, start],
    [start, start - 1],
    [start, null],
    [start, undefined],
    [null, start],
    [today + 364, today + 366],
  ]) {
    assert.ok(!fits(s, { ...defaults, from, to }, []))
  }
  const blocked = daysBetween(today, today + 31).find((n) => busy(s, n, []))
  assert.ok(!fits(s, { ...defaults, from: blocked, to: blocked + 1 }, []))
})
test('목요일부터 일요일까지 4명이 투숙하면 금·토 2박과 추가 인원 2명의 요금을 더한다', () => {
  const from = Date.UTC(2027, 0, 7) / DAY
  assert.deepEqual(price(s, { from, to: from + 3, guests: 4 }), {
    basic: 1140000,
    extra: 180000,
    nights: 3,
    weekend: 2,
    total: 1400000,
  })
  assert.equal(price(s, defaults).total, 380000)
})
test('지역, 인원, 편의시설, 추가 인원을 포함한 예산을 함께 적용한다', () => {
  const q = { ...defaults, guests: 3, region: '강원', features: ['수영장', '숲 전망'], budget: 410000 }
  assert.deepEqual(
    stays.filter((x) => matches(x, q, [])),
    [s],
  )
  for (const delta of [{ guests: 5 }, { region: '제주' }, { features: ['한옥'] }, { budget: 409999 }])
    assert.equal(matches(s, { ...q, ...delta }, []), false)
})

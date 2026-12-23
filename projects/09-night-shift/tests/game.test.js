import test from 'node:test'
import assert from 'node:assert/strict'
import {
  create,
  advance,
  cap,
  order,
  restock,
  sell,
  total,
  payment,
  missing,
  earnings,
  patience,
  activeEvent,
  finishJob,
  buy,
  conversation,
} from '../src/logic.js'
import { path, walkable, counter, till, door, browsing, distance } from '../src/paths.js'

test('첫 조작 전에는 손님과 시간이 기다린다', () => {
  const s = create()
  advance(s, 90)
  assert.equal(s.minutes, 0)
  assert.equal(s.queue.length, 1)
  assert.equal(s.queue[0].wait, 0)
})
test('거스름돈 오류와 품절은 재고와 매출을 바꾸지 않는다', () => {
  const s = create()
  assert.equal(sell(s, 2000, true), false)
  s.stock[0] = 0
  assert.equal(sell(s, 1700, true), false)
  assert.equal(s.sales, 0)
  restock(s, 0)
  assert.equal(restock(s, 0), false)
  assert.equal(sell(s, 1700, true), true)
  assert.equal(s.stock[0], cap(s) - 1)
  assert.equal(s.sales, 3300)
  assert.equal(s.queue.length, 0)
  assert.equal(sell(s, 1700, true), false)
  assert.match(conversation(s, 0)[1], /지난번/)
})
test('대기열의 맨 앞 손님만 시간 초과로 돌아간다', () => {
  const s = create()
  s.started = true
  for (let i = 0; i < patience(s); i++) advance(s, 1)
  assert.equal(s.missed, 1)
  assert.equal(s.hearts, 4)
  assert.equal(s.queue.length, 2)
  assert.equal(s.queue[0].wait, 0)
})
test('추가 업무 완료는 한 번만 인정되고 배송은 재고 한도를 지킨다', () => {
  const s = create()
  s.minutes = 140
  assert.equal(finishJob(s, 1), false)
  assert.equal(finishJob(s, 0), true)
  assert.equal(finishJob(s, 0), false)
  assert.equal(finishJob(s, 1), true)
  assert.equal(s.stock.at(-1), 4)
  assert.equal(Math.max(...s.stock), cap(s))
  assert.equal(earnings(s), 2000)
})
test('자정부터 6시까지 판매 → 정산 → 다음 근무로 보유 자금과 업그레이드 이월', () => {
  const s = create()
  s.started = true
  for (let i = 0; i < 360; i++) {
    if (order(s).length) {
      missing(s).forEach((p) => restock(s, p))
      const n = total(order(s))
      assert.ok(sell(s, payment(n) - n, true))
    }
    finishJob(s, activeEvent(s))
    advance(s, 1)
  }
  assert.ok(s.closed && s.served >= 12 && s.bank > 40000)
  assert.equal(s.jobs.length, 3)
  advance(s, 1)
  assert.equal(s.bank, earnings(s))
  assert.ok(buy(s, 1))
  assert.ok(!buy(s, 1))
  const d = create(s)
  assert.equal(d.day, 2)
  assert.equal(d.bank, earnings(s) - 22000)
  assert.equal(d.sales, 0)
  assert.equal(cap(d), 9)
  assert.ok(!buy(d, 0))
})
test('계산대와 입구, 각 진열대 사이의 경로가 장애물을 통과하지 않는다', () => {
  for (const from of [counter, till, door, ...browsing])
    for (const to of [counter, till, door, ...browsing]) {
      const route = path(from, to)
      assert.deepEqual(route.at(-1), to)
      let a = from
      for (const b of route) {
        const steps = Math.ceil(distance(a, b) / 6)
        for (let i = 0; i < steps; i++)
          assert.ok(walkable([a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps]))
        a = b
      }
    }
})
test('손상된 저장 기록과 범위를 벗어나는 상품 번호를 거부한다', async () => {
  const { validSave } = await import('../src/logic.js')
  const s = create()
  assert.ok(validSave(JSON.parse(JSON.stringify(s))))
  assert.ok(!validSave({ ...s, entries: [{ at: 'invalid', id: 0, amount: 3000 }] }))
  s.queue[0].items[0] = 9
  assert.ok(!validSave(s))
})

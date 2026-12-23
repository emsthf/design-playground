import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, measure, quote, valid, change, move, parts } from '../src/config.js'

test('기본 소파의 외경과 구성별 가격', () => {
  const { width, height, depth } = measure(initial)
  assert.deepEqual([width, depth, height], [3040, 1620, 780])
  assert.equal(quote(initial).total, 3420000)
  const alt = change(initial, { left: false, right: false, pillows: 1, fabric: 2 })
  assert.equal(quote(alt).total, 3420000 - 360000 - 70000 + 210000 * 3)
})
test('비대칭 팔걸이와 테이블을 포함한 모든 슬롯이 틈 없이 접한다', () => {
  const modules = Object.keys(parts)
  for (const left of [false, true])
    for (const right of [false, true]) {
      const { width, slots } = measure({ ...initial, left, right, modules })
      let edge = -width / 2 + (left ? 200 : 0)
      for (const { x, w } of slots) {
        assert.equal(Math.round(x * 1000 - w * 500), edge)
        edge += w * 1000
      }
      assert.equal(edge + (right ? 200 : 0), width / 2)
    }
})
test('좌석을 옮겨도 원본과 견적을 보존한다', () => {
  const modules = move(initial.modules, 2, 0)
  assert.equal(modules[0], 'chaise')
  assert.equal(initial.modules[0], 'seat')
  assert.equal(quote({ ...initial, modules }).total, quote(initial).total)
})
test('등받이가 없을 때 쿠션과 비용을 제외한다', () => {
  const stool = change(initial, { modules: ['stool'], left: false, right: false })
  assert.equal(stool.pillows, 0)
  assert.equal(measure(stool).height, 420)
  assert.equal(quote(stool).total, 600000)
})
test('저장된 구성의 모듈 수와 소재 범위를 검사한다', () => {
  assert.ok(valid(initial))
  for (const patch of [
    { modules: [] },
    { modules: ['extra'] },
    { modules: Array(6).fill('seat') },
    { color: -1 },
    { fabric: 4 },
    { legs: 5 },
    { pillows: 3 },
  ]) {
    assert.ok(!valid({ ...initial, ...patch }))
  }
})

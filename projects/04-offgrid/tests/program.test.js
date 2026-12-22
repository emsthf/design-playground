import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { calendar, clashes, lineup, ordered, passes } from '../src/program.js'
test('두 날짜와 두 무대에 각각 세 공연이 있고 같은 무대 내 공연은 겹치지 않는다', () => {
  assert.equal(lineup.length, 12)
  for (const day of [0, 1])
    for (const stage of [0, 1]) {
      const shows = lineup.filter((a) => a.day === day && a.stage === stage)
      assert.equal(shows.length, 3)
      for (const a of shows) {
        assert.ok(existsSync('public/artists/' + a.id + '.webp'))
        assert.ok(a.start < a.end)
        assert.ok(!shows.some((b) => clashes(a, b)))
      }
    }
})
test('날짜와 시간이 모두 겹칠 때에만 충돌을 안내한다', () => {
  const [a, b, c] = lineup
  assert.ok(clashes(a, c))
  assert.ok(!clashes(a, b))
  assert.ok(!clashes(a, a))
  assert.ok(!clashes(lineup[8], lineup[11]))
})
test('저장한 두 날짜의 공연을 시간순으로 정리한다', () => {
  assert.deepEqual(
    ordered(new Set([1, 8, 2, 0])).map((a) => a.id),
    [8, 2, 0, 1],
  )
})
test('캘린더에는 한국 시간을 UTC로 변환하고 시연 일정임을 표시한다', () => {
  const ics = calendar(new Set([0, 10]))
  assert.ok(ics.includes('DTSTART:20270911T113000Z\r\nDTEND:20270911T130000Z'))
  assert.ok(ics.includes('DTSTART:20270912T070000Z'))
  assert.equal(ics.match(/SUMMARY:\[시연\]/g).length, 2)
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 2)
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'))
})
test('1일권은 날짜에 관계없이 동일한 가격이고 2일권에 할인이 있다', () => {
  assert.equal(passes[0].price, passes[1].price)
  assert.ok(passes[2].price < passes[0].price + passes[1].price)
})

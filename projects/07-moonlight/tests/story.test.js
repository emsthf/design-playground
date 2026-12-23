import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, emptyDraft, deliver, letters, linesFor, dateLabel } from '../src/story.js'

test('세 이웃이 각각 다른 편지와 결말을 갖는다', () => {
  assert.equal(new Set(letters.map((l) => l.id)).size, 3)
  assert.equal(new Set(letters.map((l) => l.end)).size, 3)
  for (const l of letters) assert.equal(emptyDraft(l).to, l.name)
})
test('우편을 부치면 해당 초안만 사라지고 원본은 변하지 않는다', () => {
  const one = emptyDraft(letters[0]),
    free = emptyDraft()
  const original = { ...initial, drafts: { rabbit: one, free }, stars: [0, 1, 2], read: ['rabbit'] }
  const first = deliver(original, 'rabbit', one)
  assert.deepEqual(first.drafts, { free })
  assert.equal(original.drafts.rabbit, one)
  assert.deepEqual(first.stars, original.stars)
  assert.deepEqual(first.read, original.read)
  assert.deepEqual(deliver(first, 'free', free).saved, [free, one])
})
test('엽서에 줄바꿈과 이모지를 보존하며 글자 너비로 행을 나눈다', () => {
  const lines = linesFor('달빛🌙별\r\n\n반가워', 3, (s) => Array.from(s).length)
  assert.deepEqual(lines, ['달빛🌙', '별', '', '반가워'])
})
test('날짜는 작성한 기기의 현지 날짜를 사용한다', () => {
  assert.equal(dateLabel(new Date(2026, 11, 22).getTime()), '2026년 12월 22일')
})

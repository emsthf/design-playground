import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { planets, wrap, missionOrder, facts } from '../src/catalog.js'
test('선택 띠는 태양에서 가까운 순으로 순환한다', () => {
  assert.equal(planets.length, 8)
  assert.equal(new Set(planets.map((p) => p.id)).size, 8)
  assert.ok(planets.every((p, i) => !i || p.distance > planets[i - 1].distance))
  assert.equal(planets[wrap(-1)].name, '해왕성')
  assert.equal(planets[wrap(8)].name, '수성')
})
test('각 행성의 수치와 비교용 지름이 있다', () => {
  for (const p of planets) {
    assert.equal(facts(p).length, 5)
    assert.ok(p.size > 0)
    assert.ok(facts(p).every(([key, value]) => key && value && !value.includes('NaN')))
  }
})
test('여덟 탐사 기록이 시간순으로 각 행성에 연결된다', () => {
  assert.deepEqual(new Set(missionOrder), new Set(planets))
  assert.ok(
    missionOrder.every(
      (p, i) => p.mission.length === 6 && (!i || +p.mission[2] >= +missionOrder[i - 1].mission[2]),
    ),
  )
})
test('표면 지도와 WebGL 대체 이미지가 모두 로컬에 있다', () => {
  for (const [i, p] of planets.entries()) {
    assert.equal(readFileSync('public/' + i + '.webp').toString('ascii', 8, 12), 'WEBP')
    assert.equal(readFileSync('public/maps/2k_' + (p.map || p.id) + '.jpg').readUInt16BE(), 0xffd8)
  }
  for (const item of [
    '2k_earth_clouds.jpg',
    '2k_earth_nightmap.jpg',
    '2k_stars_milky_way.jpg',
    'ring.png',
    'sun.webp',
  ])
    assert.ok(readFileSync('public/maps/' + item).length > 1024)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  presets,
  valid,
  stepSeconds,
  blank,
  edit,
  frequency,
  noteName,
  randomize,
  cutoffHz,
} from '../src/pattern.js'
import { encodeWav, Engine } from '../src/audio.js'
test('모든 프리셋과 빈 패턴, 무작위 패턴은 5트랙 × 16스텝이다', () => {
  for (const p of [...presets, blank(), randomize(blank())]) assert.ok(valid(p))
  assert.ok(!valid({ ...blank(), bpm: 0 }))
  assert.ok(!valid({ ...blank(), rows: [[]] }))
  assert.ok(!valid(edit(blank(), 4, 1, 1000)))
})
test('셔플 비율에 관계없이 한 마디는 4박이고 각 스텝 길이는 양수다', () => {
  for (const bpm of [55, 112, 190])
    for (const swing of [0, 50, 100]) {
      const lengths = Array.from({ length: 16 }, (_, n) => stepSeconds({ bpm, swing }, n))
      assert.ok(lengths.every((t) => t > 0))
      assert.ok(Math.abs(lengths.reduce((a, b) => a + b) - 240 / bpm) < 1e-10)
      if (swing) assert.ok(lengths[0] > lengths[1])
    }
})
test('편집은 이전 패턴을 보존하고 녹음은 화음의 중복음을 제거한다', () => {
  const original = blank(),
    a = edit(original, 0, 4)
  assert.ok(a.rows[0][4] && !original.rows[0][4])
  let b = edit(a, 4, 2, 48)
  for (const n of [52, 55, 55]) b = edit(b, 4, 2, n, true)
  assert.deepEqual(b.rows[4][2], [48, 52, 55])
  assert.equal(edit(b, 4, 2, 48).rows[4][2], null)
  assert.ok(b.rows[0][4])
})
test('건반은 12평균율로 조율하며 필터 컷오프는 단조 증가한다', () => {
  assert.equal(noteName(60), 'C4')
  assert.equal(noteName(49), 'C#3')
  assert.equal(frequency(69), 440)
  assert.equal(frequency(81), 880)
  for (let n = 0; n < 100; n++) assert.ok(cutoffHz(n) < cutoffHz(n + 1))
})
test('녹음 시 위치가 16번째에서 첫 스텝으로 순환한다', () => {
  const engine = new Engine()
  engine.ctx = { currentTime: 1.03 }
  engine.last = 15
  engine.lastTime = 1
  engine.queue = [{ time: 1.1, n: 0 }]
  assert.equal(engine.nearest(), 15)
  engine.ctx.currentTime = 1.08
  assert.equal(engine.nearest(), 0)
})
test('WAV의 헤더, 좌우 채널 인터리빙과 최대 진폭 제한을 검증한다', async () => {
  const wav = encodeWav(
    { sampleRate: 44100, getChannelData: (i) => (i ? [0, 2, -0.25] : [0, -2, 0.25]) },
    1,
    2,
  )
  const buffer = Buffer.from(await wav.arrayBuffer())
  assert.equal(buffer.subarray(0, 4).toString(), 'RIFF')
  assert.equal(buffer.readUInt32LE(24), 44100)
  assert.equal(buffer.readUInt16LE(22), 2)
  assert.equal(buffer.readUInt32LE(40), 8)
  assert.equal(buffer.length, 52)
  assert.deepEqual(
    [44, 46, 48, 50].map((n) => buffer.readInt16LE(n)),
    [-32767, 32767, 8192, -8192],
  )
})

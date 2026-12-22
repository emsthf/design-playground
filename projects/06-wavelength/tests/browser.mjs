import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { presets } from '../src/pattern.js'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
let browser
const errors = []
try {
  await server.listen()
  const url = server.resolvedUrls.local[0]
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  )
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url, { waitUntil: 'networkidle' })
  const btn = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => btn(name).click()
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('wl16.draft.v1')))
  const playing = page.locator('.number.running')
  for (const patch of presets) {
    await click('Load')
    await page.locator('.entry button').filter({ hasText: patch.name }).click()
    await click('WAV')
    await click('1')
    const [download] = await Promise.all([page.waitForEvent('download'), click('Download WAV')])
    const data = await readFile(await download.path())
    const frames = Math.round((44100 * 240) / patch.bpm)
    assert.equal(data.byteLength, 44 + 4 * frames)
    let peak = 0,
      square = 0
    for (let i = 44; i < data.byteLength; i += 2) {
      const signal = data.readInt16LE(i) / 32768
      peak = Math.max(peak, Math.abs(signal))
      square += signal * signal
    }
    const rms = Math.sqrt(square / (frames * 2))
    assert(peak < 0.999 && rms > 0.005, 'Expected audible output with headroom')
    console.log(patch.name, frames + ' frames', (20 * Math.log10(peak)).toFixed(1) + ' dBFS peak')
  }
  await click('Play')
  await playing.waitFor()
  await page.waitForFunction(() => document.querySelector('.number.running')?.textContent === '07')
  await click('Pause')
  await page.keyboard.press('Space')
  await playing.waitFor()
  await click('Stop')
  await click('Clear')
  await click('Record')
  const k = page.keyboard
  await k.down('KeyA')
  await k.down('KeyD')
  await k.down('KeyG')
  await k.press('Digit1')
  await k.up('KeyA')
  await k.up('KeyD')
  await k.up('KeyG')
  await click('Stop')
  const rec = await state()
  assert(rec.rows[0].some(Boolean))
  assert.deepEqual(rec.rows[4].flat().filter(Boolean).sort(), [48, 52, 55])
  await click('Undo')
  assert.equal(await page.locator('.pad[aria-pressed=true]').count(), 0)
  const start = await page.locator('[data-row="0"][data-step="0"]').boundingBox()
  const end = await page.locator('[data-row="0"][data-step="4"]').boundingBox()
  await page.mouse.move(start.x + 10, start.y + 10)
  await page.mouse.down()
  await page.mouse.move(end.x + 10, end.y + 10, { steps: 20 })
  await page.mouse.up()
  assert.equal(await page.locator('.row0 .pad[aria-pressed=true]').count(), 5)
  await page.getByLabel('Cutoff', { exact: true }).press('End')
  assert.equal((await state()).cutoff, 100)
  await click('Save')
  await page.locator('input').fill('Saved Groove')
  await click('Save pattern')
  await page.reload({ waitUntil: 'networkidle' })
  await click('Clear')
  await click('Load')
  await page.locator('.entry button').filter({ hasText: 'Saved Groove' }).click()
  assert.equal((await state()).name, 'Saved Groove')
  assert.equal(await page.locator('.row0 .pad[aria-pressed=true]').count(), 5)
  console.log('Desktop transport, recording, undo, editing and recall passed')
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(url, { waitUntil: 'networkidle' })
  await phone.getByText('9–16').tap()
  const cell = phone.locator('[data-row="0"][data-step="8"]')
  await cell.tap()
  assert.equal(await cell.getAttribute('aria-pressed'), 'false')
  const cdp = await phone.context().newCDPSession(phone)
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  async function keyPoint(n, id) {
    const box = await phone.locator('[data-note="' + n + '"]').boundingBox()
    return { x: box.x + box.width * 0.5, y: box.y + box.height * 0.8, id }
  }
  const a = await keyPoint(48, 1),
    s = await keyPoint(50, 1),
    d = await keyPoint(52, 2)
  await touch('touchStart', a, d)
  await phone.locator('[data-note="48"].pressed').waitFor()
  await phone.locator('[data-note="52"].pressed').waitFor()
  await touch('touchMove', s, d)
  await phone.locator('[data-note="50"].pressed').waitFor()
  await touch('touchEnd')
  await phone.locator('.pkey.pressed').first().waitFor({ state: 'detached' })
  console.log('Mobile page switch, multitouch and glissando passed')
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}

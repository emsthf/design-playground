import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { create } from '../src/logic.js'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
let browser
try {
  await server.listen()
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  )
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
    })
    const errors = []
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.url?.() || m.location().url + ' ' + m.text())
    })
    p.setDefaultTimeout(7000)
    // Listen only to this page's output before it reaches the audio device.
    await p.addInitScript(() => {
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function (...args) {
        if (args[0] === this.context.destination) {
          const meter = this.context.createAnalyser()
          connect.call(this, meter)
          window.peak = () => {
            const buf = new Float32Array(meter.fftSize)
            meter.getFloatTimeDomainData(buf)
            return Math.max(...buf.map(Math.abs))
          }
        }
        return connect.apply(this, args)
      }
    })
    await p.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
    const click = async (name) => {
      const node = p.getByRole('button', { name, exact: typeof name === 'string' })
      if (mobile) await node.tap()
      else await node.click()
    }
    const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('night-shift-v1')))
    await p.route('**/saved-fixture', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<link rel="icon" href="data:,">' }),
    )
    const load = async (state) => {
      // Leave the app before seeding a save so pagehide cannot overwrite it.
      await p.goto(new URL('/saved-fixture', server.resolvedUrls.local[0]).href)
      await p.evaluate((data) => localStorage.setItem('night-shift-v1', JSON.stringify(data)), state)
      await p.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
    }
    const text = (t) => p.getByText(t, { exact: true }).first().waitFor()
    await text('00:00')
    await click('소리 켜기')
    await p.waitForFunction(() => window.peak?.() > 0.003)
    if (mobile) await p.touchscreen.tap(195, 444)
    else await p.mouse.click(469, 486)
    await text('상품 계산')
    await click(/우산 빌려/)
    await click(/매콤 컵라면/)
    await click(/상품 스캔하기/)
    await click('1,200원')
    await text('금액을 다시 확인해 주세요.')
    await click('1,700원')
    assert.equal((await saved()).sales, 3300)
    await click('소리 끄기')
    await p.waitForFunction(() => window.peak() < 0.0001)
    await click('재고')
    await p.locator('.stockrow button').first().click()
    await click('매장으로')
    await click('업무')
    await click('가게 앞 달이와 인사하기')
    assert.ok((await saved()).cat)
    await click('일시정지')
    const time = await p.locator('#clock').textContent()
    await p.waitForTimeout(1000)
    assert.equal(await p.locator('#clock').textContent(), time)
    await click('계속하기')
    await p.reload({ waitUntil: 'networkidle' })
    await click('일지')
    await text('3,300원')
    await click('확인')
    console.log(mobile ? 'touch' : 'mouse', 'sale, audio, inventory, pause, persistence passed')
    const shortage = create()
    shortage.stock[0] = 0
    await load(shortage)
    await click('계산대')
    await click('부족한 상품 채우기')
    await p.locator('.stockrow button').first().click()
    await click('계산대로 돌아가기')
    await click(/매콤 컵라면/)
    await click(/참치 삼각김밥/)
    await click('1,700원')
    assert.equal((await saved()).served, 1)
    const active = create()
    active.minutes = 135
    active.arrival = 198
    active.started = true
    active.sales = 26000
    await load(active)
    for (const [job, task] of [
      ['바닥 청소', '빗물 닦기'],
      ['새벽 배송', '상품 정리'],
    ]) {
      await click('업무')
      await click(new RegExp(job))
      for (let i = 1; i <= 5; i++) await click(task + ' ' + i)
    }
    assert.deepEqual((await saved()).jobs, [0, 1])
    const final = await saved()
    final.minutes = 359
    final.arrival = 360
    await load(final)
    await text('아침 정산')
    await click('18,000원')
    await click('DAY 02 근무 시작')
    await text('DAY 02')
    assert.deepEqual((await saved()).upgrades, [0])
    await click('계산대')
    await click('한 번에 스캔')
    await text('받은 돈')
    await click('닫기')
    await click('일시정지')
    await click('처음부터 시작')
    await click('기록 지우기')
    assert.equal((await saved()).day, 1)
    for (const [width, height] of mobile
      ? [
          [320, 650],
          [390, 844],
          [768, 1024],
        ]
      : [
          [1024, 768],
          [1280, 720],
          [1440, 900],
        ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(120)
      const fits = await p.evaluate(() =>
        [...document.querySelectorAll('.hud button,.status,h1')].every((el) => {
          const r = el.getBoundingClientRect()
          return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight
        }),
      )
      assert(fits, 'HUD bounds ' + width)
    }
    assert.deepEqual(errors, [])
    console.log('extra jobs, closing, upgrades, next shift, reset, responsive bounds passed')
    await p.close()
  }
} finally {
  await browser?.close()
  await server.close()
}

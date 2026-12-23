import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const server = await createServer({ server: { port: 0, host: '127.0.0.1' } })
let browser
try {
  await server.listen()
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
  )
  const errors = []
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference',
    })
    p.setDefaultTimeout(7000)
    p.on('pageerror', (e) => errors.push(e.message))
    const btn = (name) => p.getByRole('button', { name, exact: true })
    const click = (name) => (mobile ? btn(name).tap() : btn(name).click())
    const close = () => click('닫기')
    await p.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
    await click('소리 켜기')
    await click('날씨와 움직임 설정')
    await click('비 오는 밤')
    await click('소리 끄기')
    for (const n of ['초승달', '수련', '우체국 창문', '초승달']) await click(n)
    await click('별 조각 지도')
    assert.equal(await p.locator('.clues .lucide-check').count(), 3)
    await click('숲 둘러보기')
    await click('우체국 들어가기')
    await click('소담의 편지 읽기')
    await click('답장 쓰기')
    await p.locator('textarea').fill('다음에 같이 산딸기 차를 마시자!')
    await click('우체국장 여울 우표')
    await click('꽃잎 분홍')
    await close()
    await p.reload({ waitUntil: 'networkidle' })
    await click('내 편지함')
    await click('쓰던 편지 1')
    await p.locator('.entry').click()
    assert.match(await p.locator('textarea').inputValue(), /산딸기/)
    assert.equal(await btn('우체국장 여울 우표').getAttribute('aria-pressed'), 'true')
    await click('미리 보기')
    await click('우체통에 넣기')
    const [download] = await Promise.all([p.waitForEvent('download'), click('그림엽서 저장')])
    const png = await readFile(await download.path())
    assert.equal(png.readUInt32BE(16), 1600)
    assert(png.readUInt32BE(20) >= 1100)
    await click('숲에서 소담 만나기')
    await click('소담의 소식 듣기')
    await close()
    await click('내 편지함')
    await click('보낸 편지 1')
    await p.locator('.entry').click()
    assert.match(await p.locator('.hand').textContent(), /산딸기/)
    await click('편지 삭제')
    await click('삭제하기')
    await close()
    assert.equal(await p.locator('.visitor').count(), 0)
    await click('빨간 우체통에 편지 쓰기')
    assert(await btn('미리 보기').isDisabled())
    await p.getByLabel('받는 이', { exact: true }).fill('다음 해의 나')
    await p.locator('textarea').fill('긴 밤에 지지 말자')
    await click('미리 보기')
    await click('다시 쓰기')
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('dialog').count(), 0)
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await p.close()
    console.log(mobile ? 'Mobile touch passed' : 'Desktop passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}

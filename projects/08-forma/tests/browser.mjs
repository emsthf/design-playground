import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
let browser
try {
  await server.listen()
  browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
    args: ['--enable-unsafe-swiftshader'],
  })
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    p.setDefaultTimeout(15000)
    const button = (name) => p.getByRole('button', { name, exact: true }).last()
    const click = (name) => (mobile ? button(name).tap() : button(name).click())
    const selected = async (name) =>
      assert.equal(await button(name).getAttribute('aria-pressed'), 'true', name)
    const wait = () =>
      p.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      )
    await p.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
    await p.locator('canvas').waitFor()
    await wait()
    assert.deepEqual(errors, [])
    const hasModel = () =>
      p.locator('canvas').evaluate((canvas) => {
        const gl = canvas.getContext('webgl2')
        const pixel = new Uint8Array(4)
        gl.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
        return pixel[3] === 255
      })
    assert(await hasModel(), 'Expected solid upholstery at the center of the canvas')
    console.log(mobile ? 'mobile' : 'desktop', '3D ready')
    await click('레더')
    await click('카멜')
    await click('브러시드 스틸')
    await selected('카멜')
    await click('실행 취소')
    await selected('월넛')
    await click('다시 실행')
    await selected('브러시드 스틸')
    await click('치수')
    await p.locator('.guide').first().waitFor()
    assert.match(await p.locator('.measure').textContent(), /3040 mm/)
    await click('분해도')
    await p.getByRole('slider').fill('48')
    await wait()
    await click('분해도')
    await click('시점 선택')
    await click('정면')
    await click('확대')
    assert.equal(await button('확대 비율 초기화').textContent(), '110%')
    await click('모듈')
    await wait()
    if (!mobile) {
      const box = await p.locator('canvas').boundingBox()
      const at = (x, y) => [box.x + x * box.width, box.y + y * box.height]
      await p.mouse.move(...at(0.68, 0.48))
      await p.mouse.down()
      await p.mouse.move(...at(0.25, 0.55), { steps: 6 })
      await p.mouse.up()
      await selected('카우치 L')
    } else {
      await click('3번 카우치')
      await click('왼쪽으로 이동')
      await selected('2번 카우치')
    }
    await click('소재')
    await click('오른쪽에 모듈 추가')
    await click('사이드 테이블')
    assert.match(await p.locator('.dims').textContent(), /3480/)
    await click('옵션')
    await p.getByRole('switch', { name: '왼쪽 팔걸이' }).click()
    await click('1개')
    await wait()
    assert.match(await p.locator('.dims').textContent(), /3280/)
    await click('구성 확인하기')
    await p.getByRole('dialog').waitFor()
    assert.match(await p.locator('.lines').textContent(), /사이드 테이블/)
    console.log('edited and priced')
    if (!mobile) {
      const [download] = await Promise.all([p.waitForEvent('download'), click('이미지 저장')])
      const bytes = await readFile(await download.path())
      assert.equal(bytes.readUInt32BE(16), 3200)
      assert(bytes.length > 50000)
    }
    await click('디자인 저장')
    await p.getByRole('textbox').fill('테스트 소파')
    await click('저장하기')
    await p.reload({ waitUntil: 'networkidle' })
    await click('내 디자인')
    await p.getByRole('button', { name: /^테스트 소파 ₩/ }).click()
    await selected('카멜')
    assert.match(await p.locator('.dims').textContent(), /3280/)
    await click('내 디자인')
    await click('테스트 소파 삭제')
    await click('삭제하기')
    await p.getByText('아직 저장한 디자인이 없습니다.').waitFor()
    await click('닫기')
    await click('전체 화면')
    await click('작업 화면으로 돌아가기')
    for (const width of mobile ? [320, 390, 768] : [1024, 1280, 1440]) {
      await p.setViewportSize({ width, height: mobile ? 844 : 800 })
      await wait()
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    assert.deepEqual(errors, [])
    console.log('passed')
    await p.close()
  }
} finally {
  await browser?.close()
  await server.close()
}

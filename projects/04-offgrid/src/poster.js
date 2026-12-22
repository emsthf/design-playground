const shapes = {
  ne: 'M4 20 20 4M5 4h15v15',
  up: 'M12 22V2M3 11l9-9 9 9',
  down: 'M12 2v20m-9-9 9 9 9-9',
  star: 'm12 2 3.08 6.4 7 .97-5.07 4.95 1.2 7-6.21-3.3-6.21 3.3 1.2-7L1.92 9.37l7-.97Z',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  menu: 'M1 6h22M1 12h22M1 18h22',
  close: 'M3 3l18 18M21 3 3 21',
  pause: 'M8 3v18M16 3v18',
  play: 'M5 3v18l15-9Z',
  plus: 'M12 2v20M2 12h20',
  minus: 'M2 12h20',
  check: 'm3 12 6 6L21 5',
  download: 'M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6',
  spark: 'M12 0v24M0 12h24M3.5 3.5l17 17m0-17-17 17',
}
export const icon = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24" fill="none" stroke="currentColor" stroke-width="${name === 'spark' ? 4.6 : 2.4}"><path d="${shapes[name]}"/></svg>`
export function poster(names) {
  document.querySelectorAll('[data-icon]').forEach((n) => (n.innerHTML = icon(n.dataset.icon)))
  const canvas = document.querySelector('#paper')
  // One grain plate, stable even as the poster moves.
  canvas.width = 1920
  canvas.height = 1120
  const ctx = canvas.getContext('2d'),
    img = ctx.createImageData(canvas.width, canvas.height)
  const pixels = new Uint32Array(img.data.buffer)
  let seed = 342
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < pixels.length; i++) {
    const v = rand()
    pixels[i] = v > 0.984 ? 0x62ffffff : v < 0.012 ? 0x62000000 : v > 0.5 ? 0x21ffffff : 0x1b000000
  }
  ctx.putImageData(img, 0, 0)
  ctx.fillStyle = '#0007'
  for (let i = 0; i < 380; i++) {
    const x = rand() * canvas.width,
      y = rand() * canvas.height
    for (let j = 0; j < 6; j++) ctx.fillRect(x + rand() * 7, y + rand() * 5, rand() * 2, rand() * 2)
  }
  const strip = names.map((s) => '<span>' + s + icon('spark') + '</span>').join('')
  document.querySelector('.tape').innerHTML = '<div>' + strip + '</div><div>' + strip + '</div>'
  const reduce = matchMedia('(prefers-reduced-motion:reduce)')
  const pause = document.querySelector('.pause'),
    ticker = document.querySelector('.ticker')
  function setPause(flag) {
    ticker.classList.toggle('stopped', flag)
    pause.innerHTML = icon(flag ? 'play' : 'pause')
    pause.setAttribute('aria-label', '아티스트 띠 ' + (flag ? '재생' : '멈추기'))
  }
  setPause(reduce.matches)
  reduce.onchange = () => setPause(reduce.matches)
  pause.onclick = () => setPause(!ticker.classList.contains('stopped'))
  const hero = document.querySelector('#poster')
  hero.onpointermove = (e) => {
    if (e.pointerType !== 'mouse' || reduce.matches) return
    const shift = e.clientX / innerWidth - 0.5
    hero.style.setProperty('--move', shift * 24 + 'px')
    hero.style.setProperty('--twist', shift * 12 + 'deg')
  }
  hero.onpointerleave = () => {
    hero.style.removeProperty('--move')
    hero.style.removeProperty('--twist')
  }
}

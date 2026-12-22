import 'pretendard/dist/web/variable/pretendardvariable.css'
import '@fontsource-variable/manrope/index.css'
import './style.css'
import { planets, wrap, missionOrder, facts } from './catalog.js'
import { icon } from './icons.js'
import { starfield } from './sky.js'
import { sound } from './sound.js'
const $ = (s) => document.querySelector(s)
const all = (s) => [...document.querySelectorAll(s)]
let index = 5,
  view = 'explore',
  engine,
  muted = true
const dialog = $('#guide')
starfield($('#stars'))
for (const button of all('[data-icon]')) {
  button.innerHTML = icon(button.dataset.icon)
  if (button.title) button.setAttribute('aria-label', button.title)
}
function image(i) {
  return '<img draggable="false" class="world world-' + i + '" alt="" src="./' + i + '.webp">'
}
$('#rail').innerHTML = planets
  .map(
    (p, i) =>
      `<button class="stop" data-planet="${i}"><span>${image(i)}</span><strong>${p.name}</strong></button>`,
  )
  .join('')
function describe(p) {
  $('#intro').innerHTML = `<h1 class="${p.id.length === 7 ? 'long' : ''}">${p.id}</h1>
 <div class="subtitle"><h2>${p.name}</h2><span></span>${p.kind}</div>
 <p>${p.text}</p>
 <button class="action" id="read">행성 자세히 보기 ${icon('open')}</button>`
  $('#read').onclick = () => guide('info')
  if (!document.body.classList.contains('still'))
    $('#hint').innerHTML = `${icon('drag')} 드래그하여 회전`
}
function guide(type) {
  const p = planets[index]
  const source = 'https://science.nasa.gov/' + p.id + '/facts/'
  dialog.innerHTML = `<div class="sheet">
 <button class="icon close" title="닫기" aria-label="닫기" autofocus>${icon('close')}</button>
 ${
   type === 'info'
     ? `
 <div class="portrait">${image(index)}</div>
 <h2 id="guide-title">${p.name} <small>${p.id}</small></h2>
 <p>${p.story}</p>
 <dl>${facts(p)
   .map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`)
   .join('')}</dl>
 <h3 class="sizes-title">적도 지름 비교</h3><div class="sizes" role="img" aria-label="두 행성의 적도 지름 비교">
 ${[p, planets[index === 2 ? 3 : 2]].map((q) => `<div><span>${q.name}</span><i style="width:${(100 * q.size) / Math.max(p.size, planets[index === 2 ? 3 : 2].size)}%"></i></div>`).join('')}
 </div>
 <small>1 AU는 지구와 태양 사이의 평균 거리입니다. 시간은 지구 기준입니다.</small>
 <div class="links"><button data-mission="${index}">탐사 기록 보기 ${icon('right')}</button>
 <a href="${source}" target="_blank" rel="noreferrer">NASA 자료 ${icon('open')}</a></div>`
     : `<h2 id="guide-title">AETHER</h2><p>수성에서 해왕성까지, 여덟 행성을 여행하는 온라인 전시입니다. 행성의 크기와 거리, 회전 속도와 조명은 관찰하기 쉽게 연출했습니다. 카시니의 모형과 비행 경로는 이해를 돕기 위한 연출입니다.</p>
 <dl><div><dt>행성 이동</dt><dd>좌우 방향키 · 스크롤</dd></div><div><dt>회전</dt><dd>드래그 · 상하 방향키</dd></div><div><dt>확대와 축소</dt><dd>두 손가락 · + / −</dd></div><div><dt>시점 초기화</dt><dd>0</dd></div><div><dt>탐색으로 돌아가기</dt><dd>Esc</dd></div></dl>
 <p>행성 정보와 탐사 기록은 <a href="https://science.nasa.gov/solar-system/planets/" target="_blank" rel="noreferrer">NASA Science</a> 자료를 참고했습니다.</p>
 <small>지도 및 고리 원본 © <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a><br>색상, 조명, 투영을 변경해 사용했습니다. 배경음은 직접 합성한 전시용 사운드입니다.</small>`
 }
 </div>`
  $('.close').onclick = () => dialog.close()
  dialog.showModal()
}
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
dialog.onclose = () => engine?.wake()
function showMissions(p) {
  const [en, ko, year, title, story, path] = p.mission
  $('#missions').innerHTML = `<div class="archive"><h2>탐사 기록</h2>
 <div class="records">${missionOrder.map((q) => `<button aria-pressed="${p === q}" data-mission="${planets.indexOf(q)}"><time>${q.mission[2]}</time>${image(planets.indexOf(q))}<span>${q.name}</span><em>${q.mission[1]}</em></button>`).join('')}</div></div>
 <article class="log" aria-live="polite"><span>${year}　/　${title}</span><h3>${en}</h3><p>${story}</p>
 <div class="links"><button data-planet="${index}">${p.name} 탐색 ${icon('right')}</button><a href="https://science.nasa.gov/mission/${path}/" target="_blank" rel="noreferrer">NASA 기록 ${icon('open')}</a></div></article>`
  const active = $('.records [aria-pressed=true]')
  active.scrollIntoView({ block: 'nearest', inline: 'center' })
  $('.records').scrollLeft = active.offsetLeft - $('.records').clientWidth / 2 + active.clientWidth / 2
}
function map() {
  const angles = [2.58, 5.64, 1, 3.5, 5.06, 0.34, 2.82, 5.93]
  $('#system').innerHTML = `<h1>태양계 지도</h1><p>행성을 선택하면 가까이 이동합니다.</p>
 <div class="orbits"><div class="sun"></div>${planets
   .map((p, i) => {
     const r = (i + 1.45) / 8.45
     return `<div class="orbit" style="width:${100 * r}%;height:${100 * r}%"></div><button class="pin" data-planet="${i}" style="left:${50 + 50 * r * Math.cos(angles[i])}%;top:${50 + 50 * r * Math.sin(angles[i])}%;--d:${[18, 25, 27, 21, 55, 47, 34, 34][i]}px">${image(i)}<b>${p.name}</b></button>`
   })
   .join('')}</div>
 <small>크기와 궤도 간격을 조정한 개념도입니다.</small>`
}
function centerStrip(strip, btn) {
  strip.scrollLeft = btn.offsetLeft - (strip.clientWidth - btn.clientWidth) / 2
}
window.addEventListener('resize', () => {
  if (view === 'missions') centerStrip($('.records'), $('.records [aria-pressed=true]'))
  if (view === 'explore') centerStrip($('#rail'), $('#rail').children[index])
})
function reflect() {
  all('[data-view]').forEach((el) =>
    el.setAttribute('aria-current', el.dataset.view === view ? 'page' : 'false'),
  )
  all('.stop,.pin').forEach((el) =>
    el.setAttribute('aria-pressed', String(+el.dataset.planet === index)),
  )
}
function select(i, mode = 'explore', direction) {
  const prev = index
  const keyboard = document.activeElement.matches('.records button')
  if (dialog.open) dialog.close()
  index = wrap(i)
  view = mode
  document.body.dataset.view = mode
  $('#target').tabIndex = mode === 'system' ? -1 : 0
  $('#target').setAttribute('aria-label', planets[index].name + ' 회전')
  $('#fallback').innerHTML = image(index)
  document.title = planets[index].name + ' · AETHER'
  for (const id of ['explore', 'missions', 'system']) $('#' + id).hidden = id !== mode
  if (view === 'explore') {
    describe(planets[index])
    if (prev !== index && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const direction = Math.sign(i - prev)
      $('#stars').animate(
        [
          { transform: 'none' },
          { transform: 'translateX(' + -direction * 3 + '%) scale(1.08)', offset: 0.48 },
          { transform: 'none' },
        ],
        { duration: 1100, easing: 'ease-in-out' },
      )
    }
  }
  if (view === 'missions') {
    showMissions(planets[index])
    if (keyboard) $('.records [aria-pressed=true]').focus({ preventScroll: true })
  }
  reflect()
  if (mode === 'explore') centerStrip($('#rail'), $('#rail').children[index])
  engine?.show(index, mode, direction || Math.sign(i - prev) || 1).catch(fallback)
}
function fallback() {
  document.body.classList.add('still')
  $('#fallback').hidden = false
  $('#hint').textContent = '정지 이미지 모드'
  $('#target').hidden = true
  engine = null
}
function step(d) {
  if (view === 'missions') {
    const pos = missionOrder.indexOf(planets[index])
    select(planets.indexOf(missionOrder[wrap(pos + d)]), view, d)
  } else select(index + d, 'explore', d)
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('button')
  if (!el) return
  const { planet, view: mode, mission } = el.dataset
  if (mode) select(index, mode)
  if (planet != null) select(+planet)
  if (mission != null) select(+mission, 'missions')
})
$('#home').onclick = () => select(5)
$('#about').onclick = () => guide('help')
$('#prev').onclick = () => step(-1)
$('#next').onclick = () => step(1)
$('#closer').onclick = () => engine?.magnify(0.16)
$('#farther').onclick = () => engine?.magnify(-0.16)
$('#reset').onclick = () => engine?.reset()
$('#sound').onclick = async () => {
  try {
    await sound(muted)
    muted = !muted
    $('#sound').setAttribute('aria-pressed', String(!muted))
    $('#sound-name').textContent = 'Sound ' + (muted ? 'off' : 'on')
  } catch {
    $('#sound-name').textContent = '사용 불가'
  }
}
const full = $('#full')
if (!document.fullscreenEnabled) full.hidden = true
full.onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  full.innerHTML = icon(document.fullscreenElement ? 'exit' : 'full')
  full.title = document.fullscreenElement ? '전체 화면 종료' : '전체 화면'
  full.setAttribute('aria-label', full.title)
}
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === 'Escape' && view !== 'explore') select(index)
  if (view === 'system') return
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    step(e.key === 'ArrowRight' ? 1 : -1)
  }
  if (view !== 'explore') return
  if (['+', '=', '-'].includes(e.key)) engine?.magnify(e.key === '-' ? -0.16 : 0.16)
  if (e.key === '0') engine?.reset()
  if (['ArrowDown', 'ArrowUp'].includes(e.key) && e.target !== $('#target'))
    $('#target').dispatchEvent(new KeyboardEvent('keydown', { key: e.key }))
})
let wheelSum = 0,
  lastWheel = 0,
  lastStep = -1000
window.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || dialog.open || view !== 'explore' || e.target.closest('#rail')) return
    const now = performance.now()
    if (now - lastWheel > 175) wheelSum = 0
    lastWheel = now
    if (now - lastStep < 950) return
    wheelSum += e.deltaY * (e.deltaMode === 1 ? 24 : 1)
    if (Math.abs(wheelSum) > 64) {
      step(Math.sign(wheelSum))
      wheelSum = 0
      lastStep = now
    }
  },
  { passive: true },
)
map()
select(index)
import('./stage.js')
  .then(({ stage }) => {
    engine = stage()
    if (!engine) return fallback()
    return engine.show(index, view, 1)
  })
  .catch(fallback)

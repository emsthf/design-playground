import { setupSound } from './sound.js'
import { ticketView, ticketImage } from './ticket.js'
import '@fontsource/anton/latin-400.css'
import '@fontsource-variable/archivo/standard.css'
import '@fontsource/permanent-marker/latin-400.css'
import 'pretendard/dist/web/variable/pretendardvariable.css'
import './style.css'
import { lineup, ordered, clashes, minutes, stages, dates, passes, calendar } from './program.js'
import { poster, icon } from './poster.js'
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
poster(lineup.map((a) => a.name))
let picks = new Set(),
  day = 'all',
  schedule = 0
try {
  const saved = JSON.parse(localStorage.getItem('offgrid-27') || '[]')
  picks = new Set(ordered(new Set(saved)).map((a) => a.id))
} catch {}
const pic = (a) => `<img loading="lazy" alt="" src="./artists/${a.id}.webp">`
const star = (a) =>
  `<button class="star" data-save="${a.id}" aria-label="${a.name} 내 시간표" aria-pressed="${picks.has(a.id)}">${icon('star')}</button>`
function gallery() {
  $('#gallery').innerHTML = lineup
    .filter((a) => day === 'all' || a.day === +day)
    .map(
      (a) => `
 <article><button data-act="${a.id}"><div class="shot">${pic(a)}<b>${dates[a.day]}</b></div><h3>${a.name}${icon('ne')}</h3></button>${star(a)}</article>`,
    )
    .join('')
}
gallery()

const modal = $('dialog')
const dayButtons = (attr, selected) =>
  all('[data-' + attr + ']').forEach((btn) =>
    btn.setAttribute('aria-pressed', String(btn.dataset[attr] === String(selected))),
  )
function table() {
  const timeGrid = Array.from(
    { length: 8 },
    (_, i) => `<div class="time" style="grid-row:${2 + i * 4}"><time>${i + 15}:00</time></div>`,
  )
  const blocks = lineup
    .filter((a) => a.day === schedule)
    .map((a) => {
      const row = (minutes(a.start) - 900) / 15 + 2
      const span = (minutes(a.end) - minutes(a.start)) / 15
      return `<div class="slot stage${a.stage}" style="grid-column:${a.stage + 2};grid-row:${row}/span ${span}"><button data-act="${a.id}"><small>${a.start} — ${a.end}</small><strong>${a.name}</strong></button>${star(a)}</div>`
    })
  $('#schedule').innerHTML =
    stages.map((stage, i) => `<h3 class="stage${i}">${icon('spark')}${stage} STAGE</h3>`).join('') +
    timeGrid.join('') +
    blocks.join('')
}
function sync() {
  for (const el of all('[data-count]')) {
    el.textContent = picks.size
    el.parentElement.classList.toggle('active', !!picks.size)
  }
  for (const el of all('[data-save]')) el.setAttribute('aria-pressed', picks.has(+el.dataset.save))
}
function toast(message) {
  clearTimeout(toast.timer)
  $('#toast').textContent = message
  toast.timer = setTimeout(() => ($('#toast').textContent = ''), 2200)
}
function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
let origin,
  screen = null,
  artist = null,
  pending = null,
  oldScreen = null
const ticket = { option: 2, qty: 1, confirmed: false }
const closeButton = `<button class="close" data-do="close" aria-label="닫기">${icon('close')}</button>`
const footerButton = (text, action, symbol = 'ne') =>
  `<button class="solid" data-do="${action}">${text}${icon(symbol)}</button>`
function setModal(name, content) {
  clearTimeout(toast.timer)
  $('#toast').textContent = ''
  screen = name
  const previous = modal.open
  if (!previous) origin = document.activeElement
  modal.innerHTML = `<div class="panel ${name}">${closeButton}${content}</div>`
  if (!previous) modal.showModal()
  modal.scrollTop = 0
  modal.querySelector('.close').focus({ preventScroll: true })
}
function close() {
  if (screen === 'collision') {
    pending = null
    if (oldScreen === 'artist') {
      detail(artist)
      return
    }
  }
  modal.close()
  screen = null
  if (origin?.isConnected && document.activeElement !== origin) origin.focus({ preventScroll: true })
}
function detail(a) {
  artist = a
  const saved = picks.has(a.id)
  setModal(
    'artist',
    `
 <div class="mug">${pic(a)}<span>${a.country} / ${a.genre}</span></div>
 <div class="bio">
 <h2 id="title">${a.name}</h2><p class="by">${a.ko}</p>
 <div class="when">${dates[a.day]}　${a.start} — ${a.end}<span>${stages[a.stage]} STAGE</span></div>
 <p>${a.story}</p>
 <button class="solid" data-save="${a.id}" aria-pressed="${saved}">${saved ? '내 시간표에서 빼기' : '내 시간표에 담기'} ${icon(saved ? 'check' : 'star')}</button>
 <button class="under" data-my>MY GRID 열기 (${picks.size}) ${icon('ne')}</button>
 </div>`,
  )
}
const overlap = (a) => ordered(picks).filter((other) => clashes(a, other))
function row(a, control) {
  return `<div class="entry"><div><strong>${a.name}</strong><span>${a.start} – ${a.end}　/　${stages[a.stage]} STAGE</span></div>${control || ''}</div>`
}
function myGrid() {
  const list = ordered(picks)
  const grouped = dates
    .map((date, i) => {
      const filtered = list.filter((a) => a.day === i)
      return filtered.length
        ? `<h3>${date}</h3>${filtered.map((a) => row(a, `<span class="remove">${overlap(a).length ? '<b>시간 겹침</b>' : ''}<button data-save="${a.id}" aria-label="${a.name} 삭제">${icon('close')}</button></span>`)).join('')}`
        : ''
    })
    .join('')
  setModal(
    'mygrid',
    `<h2 id="title">MY GRID <sup>${list.length}</sup></h2>
 ${
   list.length
     ? `<p>2027. 09. 11 — 12　/　서울 난지한강공원</p>${grouped}
 ${footerButton('캘린더 일정 저장 (.ics)', 'ics', 'download')}<button class="under" data-do="go-table">전체 타임테이블 보기 ${icon('down')}</button>`
     : `<p class="empty">아직 고른 공연이 없어요.<br>라인업에서 별을 눌러 내 시간표를 만들어 보세요.</p>${footerButton('라인업 보기', 'go-acts', 'down')}`
 }`,
  )
}
function toggle(a, method) {
  const conflicts = overlap(a)
  const saved = picks.has(a.id)
  if (!saved && conflicts.length && !method) {
    pending = a
    oldScreen = screen
    setModal(
      'collision',
      `<h2 id="title">시간이 겹쳐요</h2><p>${dates[a.day]}에 이미 고른 공연과 시간이 겹칩니다.</p>
 <h3>새로 고른 공연</h3>${row(a)}
 <h3>기존 공연</h3>${conflicts.map((other) => row(other)).join('')}
 ${footerButton('둘 다 담기', 'keep', 'plus')}
 <button class="under" data-do="swap">기존 공연을 새 공연으로 교체</button>`,
    )
    return
  }
  if (method === 'swap') conflicts.forEach((other) => picks.delete(other.id))
  if (saved) picks.delete(a.id)
  else picks.add(a.id)
  sync()
  let msg = saved ? 'MY GRID에서 뺐습니다' : 'MY GRID에 담았습니다'
  try {
    localStorage.setItem('offgrid-27', JSON.stringify([...picks]))
  } catch {
    msg = '현재 탭에만 반영됩니다'
  }
  const back = method ? oldScreen : screen
  pending = null
  if (back === 'artist') detail(a)
  else if (back === 'mygrid') myGrid()
  else {
    if (modal.open) {
      screen = null
      close()
    }
    toast(msg)
  }
}
function openTicket() {
  setModal('ticket', ticketView(ticket))
}
function nav(open) {
  $('#menu').setAttribute('aria-expanded', open)
  $('#menu').innerHTML = icon(open ? 'close' : 'menu')
  $('#nav').classList.toggle('open', open)
}
const actions = {
  close,
  keep: () => toggle(pending, 'keep'),
  swap: () => toggle(pending, 'swap'),
  'go-acts': () => {
    close()
    $('#lineup').scrollIntoView()
  },
  'go-table': () => {
    close()
    $('#timetable').scrollIntoView()
  },
  ics: () =>
    download(
      new Blob([calendar(picks)], { type: 'text/calendar;charset=utf-8' }),
      'OFFGRID-2027-demo.ics',
    ),
  issue: () => {
    ticket.confirmed = true
    openTicket()
  },
  change: () => {
    ticket.confirmed = false
    openTicket()
  },
  pass: () => ticketImage(ticket).toBlob((blob) => download(blob, 'OFFGRID-2027-demo.png')),
}
function price() {
  const p = passes[ticket.option]
  $('#total').textContent = (p.price * ticket.qty).toLocaleString('ko-KR') + '원'
  $('#qty').textContent = ticket.qty
  for (const btn of all('[data-qty]')) btn.disabled = ticket.qty === (+btn.dataset.qty === 1 ? 4 : 1)
  dayButtons('pass', ticket.option)
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button,a')
  if (button?.id === 'menu') {
    nav(!$('#nav').classList.contains('open'))
    return
  }
  if ($('#nav').classList.contains('open')) {
    nav(false)
    if (button?.hasAttribute('data-my')) $('#menu').focus()
  }
  if (e.target === modal) {
    close()
    return
  }
  if (!button) return
  const d = button.dataset
  if ('day' in d) {
    day = d.day
    dayButtons('day', day)
    gallery()
    if (day !== 'all') {
      schedule = +day
      dayButtons('schedule', schedule)
      table()
    }
  }
  if ('schedule' in d) {
    schedule = +d.schedule
    dayButtons('schedule', schedule)
    table()
  }
  if ('act' in d) detail(lineup[d.act])
  if ('save' in d) toggle(lineup[d.save])
  if ('my' in d) myGrid()
  if ('tickets' in d) openTicket()
  if ('pass' in d) {
    ticket.option = +d.pass
    price()
  }
  if ('qty' in d) {
    ticket.qty = Math.max(1, Math.min(4, ticket.qty + Number(d.qty)))
    price()
  }
  if (d.do) actions[d.do]()
})
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    nav(false)
    $('#menu').focus()
  }
})
$('#nav').addEventListener('focusout', (e) => {
  if (e.relatedTarget && !$('#nav').contains(e.relatedTarget) && e.relatedTarget !== $('#menu'))
    nav(false)
})
table()
sync()
setupSound($('.sound'))

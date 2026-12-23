import './style.css'
import { logo, icon, portrait } from './pixels'
import { world } from './world'
import { soundtrack } from './audio'
import {
  validSave,
  events,
  activeEvent,
  jobBonus,
  finishJob,
  conversation,
  create,
  advance,
  cap,
  order,
  restock,
  sell,
  products,
  guests,
  money,
  total,
  missing,
  payment,
  upgrades,
  buy,
  objectives,
  achieved,
  earnings,
  cost,
  time,
  pad,
  patience,
} from './logic'

const $ = (s) => document.querySelector(s)
const saveKey = 'night-shift-v1'
let jobSteps = 0,
  jobId = -1
let s = create(),
  speed = 1,
  lastPaid = '',
  lastClock = -1,
  noticeTimer,
  shop,
  mode = '',
  selected = -1,
  scanned = [],
  talked = false,
  wrong = false,
  muted = true
const panel = $('#panel'),
  audio = soundtrack()
try {
  const data = JSON.parse(localStorage.getItem(saveKey))
  if (validSave(data)) s = data
} catch {}
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(s))
  } catch {
    notice('저장 공간 부족 · 현재 탭에서만 유지됩니다')
  }
}
function art(root = document) {
  root.querySelectorAll('[data-art]').forEach((el) => el.replaceChildren(icon(el.dataset.art)))
}
const pic = (key) => '<span class="pic" data-art="' + key + '"></span>'
logo($('#logo'))
portrait($('#portrait'), 0)
art()
function notice(text) {
  const area = $('#notice')
  clearTimeout(noticeTimer)
  area.textContent = text
  area.hidden = false
  noticeTimer = setTimeout(() => (area.hidden = true), 2700)
}
function update() {
  $('#clock').textContent = time(s.minutes)
  $('#day').textContent = 'DAY ' + pad(s.day)
  $('#weather').replaceChildren(icon(s.minutes < 288 ? 'rain' : s.minutes < 318 ? 'moon' : 'sun'))
  $('.timeline div').style.width = s.minutes / 3.6 + '%'
  $('#sales').textContent = money(s.sales)
  $('#served').textContent = s.served + '명'
  $('#rating').innerHTML = Array.from(
    { length: 5 },
    (_, i) => '<span class="' + (i < s.hearts ? '' : 'dim') + '"></span>',
  ).join('')
  document.querySelectorAll('#rating span').forEach((el) => el.append(icon('heart')))
  $('[data-open=order] em').hidden = !s.queue.length
  $('[data-open=order] em').textContent = s.queue.length
  $('#rating').setAttribute('aria-label', s.hearts + ' / 5')
  const urgent = s.queue[0]?.wait > patience(s) * 0.7
  $('[data-open=order]').classList.toggle('urgent', urgent)
  const job = activeEvent(s)
  const badge = $('[data-open=tasks] em')
  badge.hidden = job < 0
  badge.textContent = '!'
  const message = $('#message')
  message.querySelector('b').textContent = '나  ·  야간 근무자'
  message.querySelector('span span').textContent = hint(job, urgent)
  audio.weather(Math.max(0, 1 - (s.minutes - 216) / 72))
  lastClock = Math.floor(s.minutes)
}
function hint(job, urgent) {
  if (s.closed) return '오늘도 무사히 마쳤다!'
  if (missing(s).length) return '진열대가 비었네. 재고를 채워야겠어.'
  if (urgent) return '손님이 오래 기다리셨어. 서두르자!'
  if (s.queue.length)
    return !s.served && !s.missed ? '첫 손님이다! 계산대를 눌러 보자.' : '손님이 계산을 기다리고 있어.'
  if (job >= 0) return events[job][2]
  if (!s.cat) return '가게 앞에 고양이가 왔네. 인사할까?'
  if (s.stock.some((n) => n < 3)) return '상품이 떨어지기 전에 채워 두자.'
  return '조용한 밤이네. 오늘 할 일을 확인해 볼까?'
}
function tick(dt) {
  if (!s.started || s.closed) return
  const before = activeEvent(s)
  const event = advance(s, dt * speed * 1.25)
  if (before !== activeEvent(s)) {
    notice(events[activeEvent(s)][2])
    audio.fx('bell')
  }
  if (event === 'left') {
    shop.sync()
    notice('손님이 기다리다 돌아갔어요. 평판 -1')
    audio.fx('bad')
  } else if (event === 'arrival') {
    shop.sync()
    audio.fx('bell')
  }
  if (event || Math.floor(s.minutes) !== lastClock) {
    update()
    if (event || lastClock % 5 === 0) save()
    if (event === 'end') {
      audio.fx('coins')
      open('end')
    }
  }
}
function start() {
  if (!s.closed && !s.started) {
    s.started = true
    save()
  }
}
function meetCat() {
  if (!s.cat) {
    s.cat = true
    s.hearts = Math.min(5, s.hearts + 1)
    save()
    update()
    notice('달이가 골골거려요.  업무 1개 완료!')
  } else notice('달이  “야옹~”')
  audio.fx('cat')
}
function interact(id, n) {
  if (mode || s.closed) return
  if (id === 'job' && activeEvent(s) >= 0) open('job')
  else if (id === 'cat') meetCat()
  else if (id === 'hello') {
    notice(guests[n - 1][0] + '  “' + conversation(s, n - 1)[1] + '”')
    audio.fx('bell')
  } else if (typeof id === 'number') {
    selected = id
    open('stock')
  } else if (id === 'order' && !s.queue.length) notice('아직 계산을 기다리는 손님이 없어요.')
  else open(id)
}
shop = world($('#store'), {
  state: () => s,
  interact,
  tick,
  start,
  unlock: audio.unlock,
  chime: () => audio.fx('bell'),
  payout: () => lastPaid,
  frozen: () => !!mode,
  fail: () => notice('배경을 불러올 수 없어요. 새로고침해 주세요.'),
})
update()
let returning = false
const headings = {
  order: '상품 계산',
  stock: '재고 관리',
  tasks: '오늘의 업무',
  diary: '근무 일지',
  pause: '잠시 쉬는 중',
  help: '근무 안내',
  end: '아침 정산',
  reset: '처음부터 시작',
}
const button = (action, label, cls = '', disabled = false) =>
  '<button data-do="' +
  action +
  '" class="' +
  cls +
  '" ' +
  (disabled ? 'disabled' : '') +
  '>' +
  label +
  '</button>'
function open(id) {
  if (id === 'job') {
    jobId = activeEvent(s)
    jobSteps = 0
    headings.job = events[jobId][1]
  }
  if (id === 'order') {
    scanned = []
    wrong = false
    talked = false
  }
  mode = id
  shop.clear()
  $('#notice').hidden = true
  renderPanel()
  if (!panel.open) panel.showModal()
  panel.focus()
  panel.scrollTop = 0
}
function close() {
  if (s.closed && mode !== 'end') {
    open('end')
    return
  }
  if (mode === 'end' && s.closed) return
  selected = -1
  returning = false
  mode = ''
  panel.close()
  update()
  save()
}
function row(name, v) {
  return '<div class="line"><span>' + name + '</span><b>' + v + '</b></div>'
}
function checkout() {
  const q = s.queue[0]
  const [name, greet, reply, thanks] = conversation(s, q.id)
  const sum = total(q.items),
    cash = payment(sum),
    change = cash - sum
  const ready = scanned.length === q.items.length
  let body =
    '<div class="visitor"><canvas id="guest" width="78" height="78"></canvas><div><strong>' +
    name +
    '</strong><p>' +
    (talked ? thanks : greet) +
    '</p></div></div>'
  body += button('chat', talked ? '대화 완료  ♥' : '“' + reply + '”', 'reply', talked)
  body +=
    '<div class="caption">상품 스캔  ' +
    scanned.length +
    ' / ' +
    q.items.length +
    '</div><div class="goods">'
  q.items.forEach((i, j) => {
    const [key, label, n] = products[i],
      done = scanned.includes(j)
    body += button(
      'scan' + j,
      pic(key) + label + '<b>' + (!s.stock[i] ? '품절' : done ? '✓ 스캔 완료' : money(n)) + '</b>',
      done ? (scanned.at(-1) === j ? 'checked laser' : 'checked') : '',
      done || !s.stock[i],
    )
  })
  body += '</div>' + row(ready ? '합계' : '스캔한 금액', money(total(scanned.map((i) => q.items[i]))))
  if (missing(s).length) return body + button('shortage', '부족한 상품 채우기', 'primary')
  if (!ready)
    return body + button('scan', s.upgrades.includes(0) ? '한 번에 스캔' : '상품 스캔하기  ↵', 'primary')
  body += row('받은 돈', money(cash))
  const choices = [change, change < 1000 ? change + 2000 : change - 500, change + 500]
  const n = (s.day + q.seq) % 3
  choices.push(...choices.splice(0, n))
  return (
    body +
    '<div class="caption ' +
    (wrong ? 'warn' : '') +
    '">' +
    (wrong ? '금액을 다시 확인해 주세요.' : '거스름돈을 건네주세요.') +
    '</div><div class="amounts">' +
    choices.map((v) => button('pay' + v, money(v))).join('') +
    '</div>'
  )
}
function inventory() {
  return (
    '<p>한 품목을 가득 채울 때마다 정산에서 300원이 차감됩니다.</p>' +
    products
      .map(([key, label], i) => {
        const full = s.stock[i] >= cap(s)
        return (
          '<div class="stockrow ' +
          (i === selected ? 'highlight' : '') +
          '">' +
          pic(key) +
          '<div>' +
          label +
          '<small>' +
          s.stock[i] +
          ' / ' +
          cap(s) +
          '</small></div>' +
          button('fill' + i, full ? '완료' : '채우기', '', full) +
          '</div>'
        )
      })
      .join('') +
    (returning
      ? button('return', '계산대로 돌아가기', 'primary')
      : button('done', '매장으로', 'primary'))
  )
}
function sideJob() {
  const parcel = jobId === 1
  const intro = parcel
    ? '상자에서 상품을 꺼내세요. 전 품목의 재고가 2개씩 보충됩니다.'
    : '물방울을 눌러 입구에 고인 빗물을 닦아 주세요.'
  let html = '<p>' + intro + '</p><div class="job ' + (parcel ? 'parcel' : 'wet') + '">'
  for (let i = 0; i < 5; i++) {
    const label = parcel ? '상품 정리' : '빗물 닦기'
    html +=
      '<button data-do="clear' +
      i +
      '" aria-label="' +
      label +
      ' ' +
      (i + 1) +
      '" ' +
      (jobSteps & (1 << i) ? 'disabled' : '') +
      '>' +
      (parcel ? pic(products[i][0]) : '<span>◆</span>') +
      '</button>'
  }
  return html + '</div>' + row('추가 수당', money(1000))
}
function tasks() {
  return (
    '<p>매일 아침 6시 정산 때 완료한 업무당 1,500원을 더 받아요.</p>' +
    objectives(s)
      .map(([label, n, max, unit]) =>
        row((n >= max ? '✓ ' : '□ ') + label, n.toLocaleString() + ' / ' + max.toLocaleString() + unit),
      )
      .join('') +
    (activeEvent(s) >= 0 ? button('job', events[activeEvent(s)][1] + '  +1,000원', 'primary') : '') +
    (!s.cat ? button('cat', '가게 앞 달이와 인사하기', 'wide') : '') +
    button('done', '확인', 'primary')
  )
}
function diary() {
  return (
    row('보유 자금', money(s.bank)) +
    row('만난 손님', Object.keys(s.visits).length + ' / ' + guests.length + '명') +
    (s.upgrades.length ? row('가게 시설', s.upgrades.map((i) => upgrades[i][0]).join(', ')) : '') +
    '<div class="caption">DAY ' +
    pad(s.day) +
    ' · 판매 기록</div>' +
    (s.entries.length
      ? s.entries
          .map((e) => row(e.at + '　' + guests[e.id][0] + (e.talked ? ' ♥' : ''), money(e.amount)))
          .join('')
      : '<p>첫 계산을 마치면 판매 기록이 남아요.</p>') +
    button('done', '확인', 'primary')
  )
}
function end() {
  return (
    '<p>DAY ' +
    pad(s.day) +
    ' · 06:00　오늘도 수고했어요!</p>' +
    row('응대 / 돌아간 손님', s.served + '명 / ' + s.missed + '명') +
    row('매출', money(s.sales)) +
    row('업무 보너스 + 추가 수당', money(achieved(s) * 1500 + jobBonus(s))) +
    row('재고 보충 비용', '−' + money(cost(s))) +
    row('오늘의 수익', money(earnings(s))) +
    row('보유 자금', money(s.bank)) +
    '<div class="caption">다음 근무를 위한 업그레이드</div>' +
    upgrades
      .map(
        ([name, desc, fee], i) =>
          '<div class="stockrow"><div>' +
          name +
          '<small>' +
          desc +
          '</small></div>' +
          button(
            'buy' + i,
            s.upgrades.includes(i) ? '보유' : money(fee),
            '',
            s.upgrades.includes(i) || fee > s.bank,
          ) +
          '</div>',
      )
      .join('') +
    button('next', 'DAY ' + pad(s.day + 1) + ' 근무 시작', 'primary')
  )
}
function renderPanel() {
  let content = ''
  switch (mode) {
    case 'job':
      content = sideJob()
      break
    case 'stock':
      content = inventory()
      break
    case 'tasks':
      content = tasks()
      break
    case 'diary':
      content = diary()
      break
    case 'order':
      content = checkout()
      break
    case 'end':
      content = end()
      break
    case 'help':
      content =
        '<p>자정부터 아침 6시까지 달밤 편의점을 맡아 주세요. 매장 바닥을 누르거나 방향 키로 이동합니다. 세로 화면에서는 좌우로 밀어 매장을 둘러보세요.</p><p>노란 느낌표가 뜬 손님이나 계산대를 누르세요. 상품을 스캔한 뒤 거스름돈을 고르면 됩니다. 기다림이 길어지면 손님이 떠나요. 대화하면 평판이 회복됩니다.</p><p>진열대나 냉장고를 눌러 재고를 채우고 업무를 완수해 보세요. 정산 후에는 시설을 업그레이드할 수 있어요.</p><p>스페이스 · 상호작용　 ESC · 닫기 / 일시정지<br>1~4 · 계산대 / 재고 / 업무 / 일지</p><p>첫 이동이나 계산부터 시간이 흐릅니다. 메뉴에서는 멈추며 현재 브라우저에 자동 저장됩니다.</p>' +
        button('done', '확인', 'primary')
      break
    case 'pause':
      content =
        row('DAY ' + pad(s.day), time(s.minutes)) +
        button('done', '계속하기', 'primary') +
        button('sound', muted ? '소리 켜기' : '소리 끄기', 'wide') +
        button('help', '근무 안내', 'wide') +
        button('reset', '처음부터 시작', 'wide')
      break
    case 'reset':
      content =
        '<p>저장한 근무 기록과 업그레이드를 모두 지우고 첫날로 돌아갈까요?</p>' +
        button('restart', '기록 지우기', 'wide warn') +
        button('pause', '취소', 'primary')
  }
  panel.innerHTML =
    '<div class="window frame"><header><h2 id="panel-title">' +
    headings[mode] +
    '</h2>' +
    (mode === 'end' ? '' : button('done', '×', 'close')) +
    '</header>' +
    content +
    '</div>'
  panel.querySelector('.close')?.setAttribute('aria-label', '닫기')
  art(panel)
  if (mode === 'order') portrait($('#guest'), s.queue[0].id + 1)
}
function scan(j) {
  if (missing(s).length || scanned.includes(j) || j < 0) return
  if (s.upgrades.includes(0)) scanned = order(s).map((_, k) => k)
  else scanned.push(j)
  audio.fx('scan')
  renderPanel()
}
function toggleSound() {
  muted = !audio.toggle()
  audio.weather(Math.max(0, 1 - (s.minutes - 216) / 72))
  $('#audio').replaceChildren(icon(muted ? 'mute' : 'sound'))
  $('#audio').setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기')
  audio.fx('bell')
}
function run(action) {
  if (action.startsWith('clear')) {
    jobSteps |= 1 << Number(action.slice(5))
    audio.fx(jobId === 1 ? 'restock' : 'tap')
    if (jobSteps === 31 && finishJob(s, jobId)) {
      close()
      notice(events[jobId][1] + ' 완료!  +1,000원')
      audio.fx('coins')
    } else renderPanel()
    return
  }
  if (action.startsWith('scan')) {
    scan(action === 'scan' ? order(s).findIndex((_, j) => !scanned.includes(j)) : +action.slice(4))
    return
  }
  if (action.startsWith('pay')) {
    const q = s.queue[0],
      sum = total(q.items)
    if (!sell(s, Number(action.slice(3)), talked)) {
      wrong = true
      audio.fx('bad')
      renderPanel()
      return
    }
    lastPaid = money(sum)
    shop.pay()
    audio.fx('coins')
    close()
    notice(guests[q.id][0] + '  “고마워요!”   +' + money(sum))
    return
  }
  if (action.startsWith('buy')) {
    if (buy(s, +action.slice(3))) audio.fx('coins')
    save()
    renderPanel()
    return
  }
  if (action.startsWith('fill')) {
    const i = +action.slice(4)
    if (restock(s, i)) {
      audio.fx('restock')
      selected = i
      save()
      update()
      renderPanel()
    }
    return
  }
  audio.fx('tap')
  switch (action) {
    case 'job':
      close()
      shop.job()
      break
    case 'done':
      close()
      break
    case 'shortage':
      returning = true
      selected = missing(s)[0]
      open('stock')
      break
    case 'return':
      returning = false
      selected = -1
      mode = 'order'
      renderPanel()
      panel.scrollTop = 0
      break
    case 'chat':
      talked = true
      renderPanel()
      break
    case 'cat':
      close()
      meetCat()
      break
    case 'sound':
      toggleSound()
      renderPanel()
      break
    case 'restart':
    case 'next':
      s = create(action === 'next' ? s : null)
      speed = 1
      showSpeed()
      shop.reset()
      close()
      break
    default:
      open(action)
  }
}
panel.onclick = (e) => {
  const act = e.target.closest('[data-do]')
  if (act) run(act.dataset.do)
  else if (e.target === panel) close()
}
panel.oncancel = (e) => {
  e.preventDefault()
  close()
}
function request(id) {
  if (mode) return
  shop.clear()
  audio.fx('tap')
  if (id === 'order') {
    if (!s.queue.length) {
      notice('아직 계산을 기다리는 손님이 없어요.')
      return
    }
    start()
    shop.checkout()
  } else open(id)
}
function showSpeed() {
  $('#speed').textContent = speed + '×'
}
showSpeed()
$('#speed').onclick = () => {
  speed = speed === 1 ? 2 : speed === 2 ? 4 : 1
  showSpeed()
  start()
  audio.fx('tap')
}
$('#audio').replaceChildren(icon('mute'))
$('#audio').onclick = toggleSound
$('#pause').onclick = () => request('pause')
$('#help').onclick = () => request('help')
$('#message').onclick = () => {
  if (missing(s).length) {
    request('order')
  } else if (s.queue.length) request('order')
  else if (activeEvent(s) >= 0) shop.job()
  else if (!s.cat) meetCat()
  else request(s.stock.some((n) => n < 3) ? 'stock' : 'tasks')
}
for (const b of document.querySelectorAll('[data-open]')) b.onclick = () => request(b.dataset.open)
const keys = {
  ArrowRight: 'right',
  ArrowLeft: 'left',
  ArrowDown: 'down',
  ArrowUp: 'up',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'up',
  KeyS: 'down',
}
window.onkeydown = (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  if (mode) {
    if (mode === 'order' && e.key === 'Enter' && e.target.tagName !== 'BUTTON' && !e.repeat) {
      e.preventDefault()
      run('scan')
    }
    return
  }
  if (keys[e.code]) {
    e.preventDefault()
    start()
    shop.down.add(keys[e.code])
    return
  }
  if (e.repeat) return
  if (e.key === 'Escape') {
    e.preventDefault()
    request('pause')
  }
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault()
    start()
    shop.interact()
  }
  if ('1234'.includes(e.key)) request(['order', 'stock', 'tasks', 'diary'][+e.key - 1])
}
window.onkeyup = (e) => shop.down.delete(keys[e.code])
window.addEventListener('blur', () => shop.clear())
window.addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    shop.clear()
    save()
  }
})
if (s.closed) open('end')

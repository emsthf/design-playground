const scents = [
  {
    id: 'santal', name: 'Santal Veil', korean: '상탈 베일', ingredient: '샌들우드',
    copy: '햇살에 데워진 샌들우드의 부드러운 결 위로<br>포근한 머스크가 얇게 내려앉습니다.',
    notes: ['카다멈, 베르가못', '샌들우드, 아이리스', '화이트 머스크, 앰버'],
    family: 'Woody Musk', accord: '샌들우드 · 아이리스 · 머스크'
  },
  {
    id: 'figue', name: 'Figue Brume', korean: '피그 브륌', ingredient: '무화과',
    copy: '새벽 안개에 젖은 무화과 잎 사이로<br>잘 익은 과육의 달콤함이 번집니다.',
    notes: ['무화과 잎, 베르가못', '무화과, 코코넛 밀크', '시더우드, 오크모스'],
    family: 'Green Fruity', accord: '무화과 잎 · 코코넛 밀크 · 시더우드'
  },
  {
    id: 'rose', name: 'Rose Cendre', korean: '로즈 상드르', ingredient: '장미',
    copy: '짙은 장미 꽃잎에 스며든 스모키한 향이<br>검은 차의 쌉싸름한 여운으로 남습니다.',
    notes: ['핑크 페퍼, 블랙커런트', '다마스크 로즈, 홍차', '인센스, 파촐리'],
    family: 'Smoky Floral', accord: '다마스크 로즈 · 홍차 · 인센스'
  }
]
const sizes = [{ml: 30, price: 98000}, {ml: 50, price: 148000}]
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const price = value => '₩' + value.toLocaleString('ko-KR')
const number = i => String(i + 1).padStart(2, '0')
const title = scent => scent.name.replace(/ (.+)/, ' <em>$1</em>')
const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const hero = $('.hero')
const panel = $('#panel')
const content = $('#content')
let current = 0
let bag = []

// Scroll only on direct navigation, so keyboard focus moves into view immediately.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]')
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = document.querySelector(link.hash)
  if (!target) return
  event.preventDefault()
  target.tabIndex = -1
  target.focus({preventScroll:true})
  target.scrollIntoView({behavior:reduced.matches ? 'instant' : 'smooth'})
})

function select(index) {
  const i = (index + scents.length) % scents.length
  if (i === current) return
  current = i
  hero.dataset.scent = i
  const scent = scents[i]
  $$('.hero__stage img').forEach((img, n) => img.classList.toggle('active', n === i))
  $$('.samples button').forEach((button, n) => button.setAttribute('aria-pressed', n === i))
  $('#edition').textContent = 'N° ' + number(i)
  $('#index').textContent = number(i)
  $('.progress').style.setProperty('--pos', i * 100 + '%')
  $('.fragrance').innerHTML = title(scent)
  $('.lead').innerHTML = scent.copy
  if (!reduced.matches) {
    $('#story').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
      {duration:650,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
}
$('.prev').onclick = () => select(current - 1)
$('.next').onclick = () => select(current + 1)
$$('.samples button').forEach((button, i) => button.onclick = () => select(i))
window.addEventListener('keydown', event => {
  if (panel.open || event.altKey || event.metaKey || hero.getBoundingClientRect().bottom < innerHeight / 2) return
  if (event.key === 'ArrowRight') select(current + 1)
  if (event.key === 'ArrowLeft') select(current - 1)
})
let start
hero.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null }, {passive:true})
hero.addEventListener('touchend', e => {
  if (!start) return
  const dx = e.changedTouches[0].clientX - start.clientX
  const dy = e.changedTouches[0].clientY - start.clientY
  if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) select(current - Math.sign(dx))
  start = null
}, {passive:true})

function preview(i) {
  const img = $('.frame img')
  img.src = 'images/' + scents[i].id + '-note.webp'
  img.alt = scents[i].ingredient
}
scents.forEach((scent, i) => {
  const button = document.createElement('button')
  button.className = 'scent'
  button.setAttribute('aria-haspopup','dialog')
  button.innerHTML = `<span class="label">N° ${number(i)}</span>
    <span><span class="name">${title(scent)}</span><span class="notes">${scent.accord}</span></span>${arrow}`
  button.onpointerenter = button.onfocus = () => preview(i)
  button.onclick = () => { select(i); detail(i) }
  $('#scents').append(button)
})

function show(view, heading, markup) {
  panel.className = view
  $('#panel-title').textContent = heading
  content.innerHTML = markup
  $('.menu-button').setAttribute('aria-expanded', view === 'menu')
  if (!panel.open) panel.showModal()
  $('#close').focus({preventScroll:true})
  panel.scrollTop = 0
}
$('#close').onclick = () => panel.close()
panel.onclick = event => { if (event.target === panel) panel.close() }
panel.onclose = () => $('.menu-button').setAttribute('aria-expanded', 'false')
$('.menu-button').onclick = () => {
  show('menu', 'ORVÉE', `<h3 class="name">Eau de <em>Parfum</em></h3>
    ${scents.map((s, i) => `<button class="menu-choice">
      <span class="texture" style="--texture:url(images/${s.id}-thumb.webp)"></span>${s.name}${arrow}</button>`).join('')}
    <a href="#collection" class="label">The Collection ${arrow}</a>`)
  $$('.menu-choice').forEach((button, i) => button.onclick = () => {
    panel.close()
    select(i)
  })
  $('.menu a').onclick = () => panel.close()
}
$('.discover').onclick = () => detail(current)

function detail(i) {
  const s = scents[i]
  let size = 1
  show('details', 'N° ' + number(i) + '　/　Eau de Parfum', `
    <img class="photo" src="images/${s.id}-note.webp" alt="${s.ingredient}">
    <h3 class="name">${title(s)}</h3>
    <p>${s.korean}　·　${s.family}</p>
    <dl>${s.notes.map((note, idx) => `<div class="row">
      <dt>${['Top','Heart','Base'][idx]}</dt><dd>${note}</dd></div>`).join('')}</dl>
    <div class="purchase">
      <div class="row"><span>용량 선택</span><span id="price" aria-live="polite"></span></div>
      <div class="options" role="group" aria-label="용량">${sizes.map(v => `<button>${v.ml} ml</button>`).join('')}</div>
      <button class="cta">쇼핑백에 담기 ${arrow}</button>
    </div>`)
  const options = $$('.options button')
  function choose(index) {
    size = index
    $('#price').textContent = price(sizes[size].price)
    options.forEach((button, n) => button.setAttribute('aria-pressed', size === n))
  }
  choose(size)
  options.forEach((button, n) => button.onclick = () => choose(n))
  $('.purchase button.cta').onclick = () => {
    const item = bag.find(item => item.i === i && item.size === size)
    if (item) item.qty++
    else bag.push({i, size, qty:1})
    showBag()
  }
}

function updateCount() {
  $$('.count').forEach(node => node.textContent = bag.reduce((sum, item) => sum + item.qty, 0))
}
function showBag() {
  updateCount()
  if (!bag.length) {
    show('shopping', 'Shopping Bag', `<p class="empty"><svg aria-hidden="true"><use href="#bag"/></svg>쇼핑백이 비어 있습니다.</p>
      <a class="cta" href="#collection">컬렉션 보기 ${arrow}</a>`)
    $('.shopping a').onclick = () => panel.close()
    return
  }
  const total = bag.reduce((sum, item) => sum + sizes[item.size].price * item.qty, 0)
  show('shopping', 'Shopping Bag', bag.map(({i,size,qty}) => `
    <div class="item">
      <img src="images/${scents[i].id}.webp" alt="${scents[i].korean}">
      <div><div class="row"><b>${scents[i].name}</b><button class="remove">삭제</button></div>
        <small>Eau de Parfum　/　${sizes[size].ml} ml</small>
        <div class="row"><div class="quantity">
          <button class="minus" aria-label="수량 줄이기" ${qty === 1 ? 'disabled' : ''}>−</button>
          ${qty}<button class="plus" aria-label="수량 늘리기">+</button>
        </div>${price(sizes[size].price*qty)}</div>
      </div>
    </div>`).join('') + `
    <div class="purchase">
      <div class="row total" aria-live="polite">합계 <span>${price(total)}</span></div>
      <button class="cta">모의 주문하기</button>
      <p class="notice">실제 결제나 배송은 진행되지 않습니다.</p>
    </div>`)
  $$('.item').forEach((row, i) => {
    row.onclick = e => {
      const action = e.target.closest('button')?.className
      if (!action) return
      if (action === 'remove') bag.splice(i, 1)
      else bag[i].qty += action === 'plus' ? 1 : -1
      const offset = panel.scrollTop
      showBag()
      panel.scrollTop = offset
      const next = $$('.item')[i]
      const target = next?.querySelector('.' + action)
      if (target) (target.disabled ? next.querySelector('.plus') : target).focus()
    }
  })
  $('.shopping .cta').onclick = () => {
    bag = []
    updateCount()
    show('complete', 'ORVÉE', `<p class="empty">모의 주문을 마쳤습니다.<br>실제 결제 금액은 0원입니다.</p>
      <button class="cta">계속 둘러보기</button>`)
    $('.complete .cta').onclick = () => panel.close()
  }
}
$$('.bag-button').forEach(button => button.onclick = showBag)

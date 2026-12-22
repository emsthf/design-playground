import { passes } from './program.js'
import { icon } from './poster.js'
const won = (n) => n.toLocaleString('ko-KR') + '원'
export function ticketView({ option, qty, confirmed }) {
  const pass = passes[option]
  if (confirmed)
    return `<h2 id="title">YOUR PASS</h2>
 <p>시연용 티켓이 완성됐습니다. 결제나 실제 예매는 진행되지 않았습니다.</p>
 <div class="stub">
 <img src="./type.svg" alt="OFFGRID">
 <small>SEOUL MUSIC FESTIVAL 2027</small>
 <div><b>${pass.date}</b><b>${pass.name} × ${qty}</b></div>
 <p>서울 난지한강공원</p>
 <div class="tear">DEMO ONLY · 입장 불가</div>
 </div>
 <button class="solid" data-do="pass">티켓 이미지 저장 ${icon('download')}</button>
 <button class="under" data-do="change">다른 티켓 만들기</button>`
  return `<h2 id="title">TICKETS</h2>
 <p>2027. 09. 11 — 12　/　서울 난지한강공원</p>
 <div class="options" role="group" aria-label="권종 선택">${passes.map((p, i) => `<button data-pass="${i}" aria-pressed="${option === i}"><i></i><strong>${p.name}<small>${p.date}</small></strong><b>${won(p.price)}</b></button>`).join('')}</div>
 <div class="qty">수량 <div><button data-qty="-1" aria-label="한 매 빼기" ${qty === 1 ? 'disabled' : ''}>${icon('minus')}</button><output id="qty">${qty}</output><button data-qty="1" aria-label="한 매 추가" ${qty === 4 ? 'disabled' : ''}>${icon('plus')}</button></div></div>
 <div class="price">합계 <strong id="total" aria-live="polite">${won(qty * pass.price)}</strong></div>
 <button class="solid" data-do="issue">시연용 티켓 만들기 ${icon('ne')}</button>
 <p class="note">실제 결제나 예매가 이루어지지 않습니다.</p>`
}
export function ticketImage({ option, qty }) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1260
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ceff23'
  ctx.fillRect(0, 0, 1080, 1260)
  ctx.fillStyle = '#10100d'
  ctx.drawImage(document.querySelector('h1 img'), 62, 74, 956, 248)
  ctx.font = '900 55px "Archivo Variable"'
  ctx.fillText('SEOUL MUSIC FESTIVAL 2027', 62, 409, 956)
  ctx.drawImage(document.querySelector('.vocal'), 452, 445, 900, 600)
  ctx.font = '104px Anton'
  ctx.fillText(passes[option].date, 62, 644, 373)
  ctx.font = '800 54px "Archivo Variable"'
  ctx.fillText(passes[option].name + ' × ' + qty, 62, 735)
  ctx.font = 'bold 41px "Pretendard Variable"'
  ctx.fillText('서울 난지한강공원', 62, 811)
  ctx.fillStyle = '#ff4c9a'
  ctx.fillRect(0, 1045, 1080, 215)
  ctx.strokeStyle = '#10100d'
  ctx.lineWidth = 5
  ctx.setLineDash([18, 14])
  ctx.beginPath()
  ctx.moveTo(0, 1045)
  ctx.lineTo(1080, 1045)
  ctx.stroke()
  ctx.fillStyle = '#10100d'
  ctx.textAlign = 'center'
  ctx.font = '900 62px "Archivo Variable","Pretendard Variable"'
  ctx.fillText('DEMO ONLY   /   입장 불가', 540, 1173)
  return canvas
}

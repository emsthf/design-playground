import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Music2,
  VolumeX,
  MoonStar,
  CloudRain,
  CloudSnow,
  Feather,
  ArrowLeft,
  Check,
  MailOpen,
  ChevronRight,
  Sparkles,
  Wind,
} from 'lucide-react'
import '@fontsource/gowun-batang/korean-400.css'
import '@fontsource/gowun-batang/korean-700.css'
import '@fontsource/nanum-pen-script/korean-400.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import './style.css'
import { artwork, letters, weather, load, storageKey } from './story'
import { music, sound, setRain } from './music'
import { Fox, Landscape } from './Scene'
import { Dialog } from './Letters'

function Emblem() {
  return (
    <svg
      className="emblem"
      viewBox="0 0 64 58"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M37 4a16 16 0 1 0 8 26A16 16 0 0 1 37 4" fill="currentColor" stroke="none" />
      <path d="M48 7v10m-5-5h10M13 15v6m-3-3h6M20 43H4m12 6H9" />
      <g transform="rotate(-14 33 40)" strokeWidth="1.9">
        <path d="M15 27h39v24H15z" fill="#11284a" />
        <path d="M15 28l20 15 19-15M15 51l14-12m25 12L41 39" />
      </g>
    </svg>
  )
}
function App() {
  const [inside, room] = useState(false),
    [page, setPage] = useState(null)
  const [audio, toggle] = useState(false),
    [rain, change] = useState(0)
  const [quiet, reduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [notice, say] = useState(''),
    [data, update] = useState(load),
    [transition, travel] = useState(false),
    [options, show] = useState(false)
  const [storageError, warn] = useState(false)
  const timer = useRef(),
    menu = useRef(),
    button = useRef()
  const Weather = [MoonStar, CloudRain, CloudSnow][rain]
  function notify(msg) {
    say(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => say(''), 3200)
  }
  function save(next) {
    update(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      warn(false)
    } catch {
      warn(true)
    }
  }
  function open(view, params) {
    show(false)
    say('')
    sound('paper')
    setPage({ view, ...params })
  }
  function close() {
    sound('paper')
    setPage(null)
  }
  function move(value) {
    setPage(null)
    show(false)
    say('')
    if (value === inside || transition) return
    sound('door')
    if (quiet) {
      room(value)
      return
    }
    travel(true)
    setTimeout(() => room(value), 405)
    setTimeout(() => travel(false), 910)
  }
  function read(l) {
    if (!data.read.includes(l.id)) save({ ...data, read: [...data.read, l.id] })
    open('read', { friend: l })
  }
  function find(n) {
    sound(n === 1 ? 'water' : 'star')
    const messages = [
      '오늘 밤 달은 누가 한 입 베어 문 빵처럼 생겼어요.',
      '수련 아래에서 작은 물고기가 꼬리를 흔들어요.',
      '여울이 마지막 손님을 기다리고 있어요.',
    ]
    if (data.stars.includes(n)) {
      notify(messages[n])
      return
    }
    const stars = [...data.stars, n]
    save({ ...data, stars })
    notify(
      stars.length === 3
        ? '별을 다 모았어요! 여울 우표가 열렸어요.'
        : messages[n] + '　✦ ' + stars.length + ' / 3',
    )
  }
  const settings = (w) => {
    setRain(w)
    change(w)
    show(false)
    sound('tap')
    notify(weather[w])
  }
  useEffect(() => {
    const down = (e) => {
      if (!menu.current?.contains(e.target) && !button.current?.contains(e.target)) show(false)
    }
    const key = (e) => {
      if (e.key === 'Escape') {
        show(false)
        say('')
      }
    }
    window.addEventListener('pointerdown', down)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    const preload = new Image()
    preload.src = artwork('inside')
  }, [])
  return (
    <main
      className={
        (quiet ? 'quiet ' : '') + (inside ? 'indoors' : 'outdoors') + (transition ? ' moving' : '')
      }
    >
      <Landscape indoors={inside} {...{ rain, quiet }}>
        {inside ? (
          <div className="clipped">
            <Fox indoors onClick={() => open('chat')} />
          </div>
        ) : (
          <>
            {['초승달', '수련', '우체국 창문'].map((label, i) => (
              <button
                className={'spot spot' + i}
                key={label}
                aria-label={label}
                onClick={() => find(i)}
              >
                {!data.stars.includes(i) && <i />}
              </button>
            ))}
            <button className="spot door" aria-label="우체국 문 열기" onClick={() => move(true)} />
            <button
              className="spot box"
              aria-label="빨간 우체통에 편지 쓰기"
              onClick={() => open('write')}
            >
              <i />
            </button>
            <Fox
              onClick={() => {
                sound('fox')
                open('chat')
              }}
            />
            {letters
              .filter((l) => data.saved.some((c) => c.key === l.id))
              .map((l) => (
                <button
                  className={'visitor visitor-' + l.id}
                  key={l.id}
                  aria-label={l.name + '의 소식 듣기'}
                  onClick={() => open('visit', { friend: l })}
                >
                  <img alt="" src={artwork(l.id)} />
                </button>
              ))}
          </>
        )}
      </Landscape>
      <header>
        {inside ? (
          <button className="outside nav" onClick={() => move(false)}>
            <ArrowLeft />
            숲으로
          </button>
        ) : (
          <div className="brand">
            <Emblem />
            <span>Moonlight Post</span>
          </div>
        )}
        <nav>
          <button
            className="nav icon"
            aria-label={audio ? '소리 끄기' : '소리 켜기'}
            aria-pressed={audio}
            title={audio ? '소리 끄기' : '소리 켜기'}
            onClick={async () => {
              try {
                await music(!audio, rain)
                toggle(!audio)
                notify(audio ? '소리를 껐어요.' : '숲의 작은 연주가 시작돼요.')
              } catch {
                notify('소리를 재생할 수 없어요. 브라우저 설정을 확인해 주세요.')
              }
            }}
          >
            {audio ? <Music2 /> : <VolumeX />}
          </button>
          <button className="nav inbox" onClick={() => open('archive')}>
            <MailOpen />내 편지함{data.read.length < 3 && <i />}
          </button>
        </nav>
      </header>
      {!inside ? (
        <section className="cover" aria-label="숲 입구">
          <h1>
            <img src={artwork('title')} alt="달빛우체국" draggable={false} />
          </h1>
          {letters.every((l) => data.saved.some((c) => c.key === l.id)) ? (
            <p>
              당신의 편지를 받은 친구들이
              <br />
              달빛 아래 마중 나왔어요.
            </p>
          ) : (
            <p>
              숲이 잠든 밤, 달빛을 따라
              <br />
              당신에게 편지 한 통이 도착했어요.
            </p>
          )}
          <button className="enter" onClick={() => move(true)}>
            <img src={artwork('envelope')} alt="" />
            우체국 들어가기
            <ChevronRight />
          </button>
        </section>
      ) : (
        <>
          <section className="speech">
            <div>
              <i />
              우체국장 여울
              <i />
            </div>
            <h1>{data.read.length === 3 ? '다시 만나 반가워요!' : '어서 와요, 여행자님!'}</h1>
            <p>
              {data.read.length === 3
                ? '답장을 쓰거나 새 편지를 부쳐 보세요.'
                : '숲속 친구들이 편지를 맡기고 갔어요.'}
              <br />
              어떤 편지부터 펼쳐 볼까요?
            </p>
          </section>
          <section className="desk" aria-label="친구들의 편지">
            {letters.map((l) => (
              <button
                className={'parcel ' + l.id}
                key={l.id}
                onClick={() => read(l)}
                aria-label={l.name + '의 편지 읽기'}
              >
                <img className="envelope" src={artwork('envelope')} alt="" />
                <img className="avatar" src={artwork(l.id)} alt="" />
                <span>
                  {data.read.includes(l.id) && <Check />}
                  {l.name}의 편지
                </span>
              </button>
            ))}
          </section>
          <button className="nav compose" onClick={() => open('write')}>
            <Feather />새 편지 쓰기
          </button>
        </>
      )}
      <footer>
        <button
          className="weather"
          ref={button}
          aria-label="날씨와 움직임 설정"
          aria-expanded={options}
          onClick={() => show(!options)}
        >
          <Weather />
          {weather[rain]}
        </button>
        {!inside && (
          <button className="stars" aria-label="별 조각 지도" onClick={() => open('guide')}>
            <Sparkles />별 조각 <span>{data.stars.length} / 3</span>
          </button>
        )}
      </footer>
      {options && (
        <aside className="options" ref={menu}>
          <strong>숲의 날씨</strong>
          {weather.map((label, i) => {
            const Icon = [MoonStar, CloudRain, CloudSnow][i]
            return (
              <button key={label} aria-pressed={rain === i} onClick={() => settings(i)}>
                <Icon />
                {label}
                {rain === i && <Check />}
              </button>
            )
          })}
          <button className="limit" aria-pressed={quiet} onClick={() => reduce(!quiet)}>
            <Wind />
            움직임 줄이기{quiet && <Check />}
          </button>
        </aside>
      )}
      {notice && (
        <button className="toast" onClick={() => say('')} role="status">
          {notice}
        </button>
      )}
      {storageError && (
        <span role="alert" className="warning">
          저장 공간이 부족해요. 창을 닫기 전에 엽서를 저장해 주세요.
        </span>
      )}
      {page && (
        <Dialog
          {...{ page, setPage, close, data, save, quiet }}
          home={() => move(false)}
          enter={() => move(true)}
        />
      )}
      {transition && <div className="passage" />}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)

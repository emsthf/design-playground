import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Undo2,
  Redo2,
  FolderOpen,
  Bookmark,
  Maximize,
  Minimize,
  Plus,
  Minus,
  RotateCcw,
  X,
  Check,
  Download,
  Box,
  Ruler,
  Layers,
  ChevronDown,
  Mouse,
  CircleHelp,
  Trash2,
  ImageDown,
} from 'lucide-react'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/dm-sans/latin-800.css'
import 'pretendard/dist/web/variable/pretendardvariable.css'
import { initial, measure, quote, price, fabrics, change, valid } from './config'
import { studio } from './studio'
import Inspector, { PartChoices } from './Inspector'
import './style.css'

const views = { perspective: '기본 시점', front: '정면', side: '측면', top: '위에서 보기' }
const titles = {
  left: '왼쪽에 모듈 추가',
  right: '오른쪽에 모듈 추가',
  info: '소재 정보',
  save: '디자인 저장',
  load: '내 디자인',
  quote: '구성 확인',
  help: '스튜디오 사용법',
  reset: '디자인 초기화',
  remove: '디자인 삭제',
}
const saveKey = 'forma.designs.v1'
function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(saveKey) || '[]').filter((s) => valid(s.d))
  } catch {
    return []
  }
}
function Tool({ label, icon: Icon, children, ...props }) {
  return (
    <button aria-label={label} title={label} {...props}>
      <Icon size={19} />
      {children}
    </button>
  )
}
function Modal({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <article>
        <div className="dialogHead">
          <h2>{title}</h2>
          <Tool icon={X} label="닫기" onClick={close} />
        </div>
        {children}
      </article>
    </dialog>
  )
}

function App() {
  const [history, setHistory] = useState({ past: [], now: initial, next: [] })
  const [tab, setTab] = useState(0),
    [selected, select] = useState(0)
  const [split, separate] = useState(100)
  const [mode, setMode] = useState(''),
    [zoom, setZoom] = useState(100)
  const [expanded, expand] = useState(false),
    [menu, showMenu] = useState(false)
  const [modal, open] = useState(''),
    [saved, setSaved] = useState(readSaved)
  const [toast, notify] = useState(''),
    [error, setError] = useState(false)
  const [thumb, preview] = useState(''),
    [removeId, remove] = useState()
  const [storageError, warn] = useState('')
  const d = history.now,
    { width, depth, height } = measure(d)
  const active = Math.min(selected, d.modules.length - 1)
  const viewer = useRef(),
    api = useRef(),
    menuRef = useRef()
  const update = (patch) =>
    setHistory((h) => {
      const now = change(h.now, patch)
      return JSON.stringify(h.now) === JSON.stringify(now)
        ? h
        : { past: [...h.past.slice(-59), h.now], now, next: [] }
    })
  const undo = () =>
    setHistory((h) =>
      !h.past.length ? h : { past: h.past.slice(0, -1), now: h.past.at(-1), next: [h.now, ...h.next] },
    )
  const redo = () =>
    setHistory((h) =>
      !h.next.length ? h : { past: [...h.past, h.now], now: h.next[0], next: h.next.slice(1) },
    )
  const toggle = (key) => {
    separate(100)
    setMode((m) => (m === key ? '' : key))
    showMenu(false)
  }
  const home = () => {
    api.current?.view('perspective')
    setMode('')
    select(0)
  }
  const close = () => {
    open('')
    warn('')
  }
  function show(key) {
    if ((key === 'save' || key === 'quote') && api.current) preview(api.current.capture(false))
    open(key)
  }
  useLayoutEffect(() => {
    try {
      api.current = studio(
        viewer.current,
        setZoom,
        (modules, i) => {
          update({ modules })
          select(i)
        },
        select,
      )
    } catch (err) {
      console.error(err)
      setError(true)
    }
    return () => api.current?.dispose()
  }, [])
  useLayoutEffect(() => {
    api.current?.update(d)
  }, [d])
  useLayoutEffect(() => {
    api.current?.options({
      explode: mode === 'explode' ? split / 100 : 0,
      dimensions: mode === 'measure',
      edit: tab === 1 && !expanded,
      selected: active,
    })
  }, [mode, tab, active, expanded])
  useEffect(() => {
    if (mode === 'explode') api.current?.separate(split / 100)
  }, [mode, split])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => notify(''), 2600)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    function key(e) {
      if (modal) return
      if (e.key === 'Escape') {
        if (menu) showMenu(false)
        else expand(false)
      }
      if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      }
    }
    const outside = (e) => {
      if (!menuRef.current?.contains(e.target)) showMenu(false)
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
    }
  }, [modal, menu])
  function write(list) {
    try {
      localStorage.setItem(saveKey, JSON.stringify(list))
      setSaved(list)
      return true
    } catch {
      warn('저장 공간이 부족하거나 브라우저에서 저장을 제한했습니다.')
      return false
    }
  }
  function save(e) {
    e.preventDefault()
    const name = e.target.elements.designName.value.trim()
    if (!name) {
      warn('디자인 이름을 입력해 주세요.')
      return
    }
    if (write([{ id: Date.now(), d, name, thumb }, ...readSaved()])) {
      close()
      notify('내 디자인에 저장했습니다.')
    }
  }
  function download() {
    if (!api.current) return
    const link = document.createElement('a')
    link.href = api.current.capture(true)
    link.download = 'FORMA-Mellow-' + Date.now() + '.png'
    link.click()
    notify('PNG 이미지를 내보냈습니다.')
  }
  const f = fabrics[d.fabric],
    q = quote(d)
  const controls = (
    <>
      <div className="viewMenu" ref={menuRef}>
        <Tool label="시점 선택" icon={Box} aria-expanded={menu} onClick={() => showMenu(!menu)}>
          <span>시점</span>
          <ChevronDown size={14} />
        </Tool>
        {menu && (
          <div className="popover">
            {Object.entries(views).map(([key, name]) => (
              <button
                key={key}
                onClick={() => {
                  api.current?.view(key)
                  showMenu(false)
                }}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
      <i />
      <Tool label="축소" icon={Minus} disabled={zoom <= 55} onClick={() => api.current?.zoomBy(-0.1)} />
      <button className="zoom" aria-label="확대 비율 초기화" onClick={() => api.current?.resetZoom()}>
        {zoom}%
      </button>
      <Tool label="확대" icon={Plus} disabled={zoom >= 250} onClick={() => api.current?.zoomBy(0.1)} />
      <i />
      <Tool
        label="치수"
        icon={Ruler}
        aria-pressed={mode === 'measure'}
        onClick={() => toggle('measure')}
      >
        <span>치수</span>
      </Tool>
      <Tool
        label="분해도"
        icon={Layers}
        aria-pressed={mode === 'explode'}
        onClick={() => toggle('explode')}
      >
        <span>분해도</span>
      </Tool>
    </>
  )
  return (
    <div className={'app' + (expanded ? ' expanded' : '')}>
      <header>
        <div className="brand">
          <img src="./forma.svg" alt="" />
          FORMA
        </div>
        <i />
        <div className="studioLabel">Design Studio</div>
        <div className="history">
          <Tool icon={Undo2} label="실행 취소" disabled={!history.past.length} onClick={undo} />
          <Tool icon={Redo2} label="다시 실행" disabled={!history.next.length} onClick={redo} />
          <Tool icon={RotateCcw} label="초기화" onClick={() => show('reset')} />
        </div>
        <i />
        <Tool
          className="library"
          label="내 디자인"
          icon={FolderOpen}
          onClick={() => {
            setSaved(readSaved())
            show('load')
          }}
        >
          <span>내 디자인</span>
        </Tool>
        <Tool className="save" label="디자인 저장" icon={Bookmark} onClick={() => show('save')}>
          <span>디자인 저장</span>
        </Tool>
      </header>
      <main>
        <div className={mode === 'explode' ? 'stage splitting' : 'stage'}>
          <div
            ref={viewer}
            className="viewer"
            role="region"
            aria-label="3D 소파. 방향 키로 회전, 더하기와 빼기 키로 확대 또는 축소"
            tabIndex={0}
            onKeyDown={(e) => {
              const dirs = {
                ArrowUp: [0, 0.1],
                ArrowDown: [0, -0.1],
                ArrowRight: [0.16, 0],
                ArrowLeft: [-0.16, 0],
              }
              if (dirs[e.key]) {
                e.preventDefault()
                api.current?.rotate(...dirs[e.key])
              }
              if (e.key === '+' || e.key === '=') api.current?.zoomBy(0.1)
              if (e.key === '-') api.current?.zoomBy(-0.1)
            }}
          >
            {['left', 'right'].map((k) => (
              <Tool
                hidden
                key={k}
                className={'add add-' + k}
                icon={Plus}
                label={titles[k]}
                onClick={() => show(k)}
              />
            ))}
            <div className="measure" hidden>
              {[0, 1, 2].map((i) => (
                <div className="guide" key={i}>
                  <span />
                </div>
              ))}
            </div>
            <div className="selector" hidden>
              {active + 1}
            </div>
            {error && (
              <div className="error">
                3D 미리보기에 WebGL 2가 필요합니다.
                <br />
                브라우저의 그래픽 가속을 켜고 다시 열어 주세요.
              </div>
            )}
          </div>
          <div className="heading">
            <h1>Mellow Sofa</h1>
            <div className="dims">
              W {width} <b>×</b> D {depth} <b>×</b> H {height} mm
            </div>
          </div>
          <div className="tools">
            <Tool icon={ImageDown} label="PNG 이미지 저장" onClick={download} disabled={error} />
            <Tool
              icon={expanded ? Minimize : Maximize}
              label={expanded ? '작업 화면으로 돌아가기' : '전체 화면'}
              onClick={() => expand(!expanded)}
            />
          </div>
          {!error && (
            <>
              <div className="dock">{controls}</div>
              {mode === 'explode' ? (
                <label className="scrub">
                  조립
                  <input
                    type="range"
                    aria-label="분해 정도"
                    min="0"
                    max="100"
                    value={split}
                    onChange={(e) => separate(Number(e.target.value))}
                  />
                  분해
                </label>
              ) : (
                <div className="hint">
                  <Mouse size={15} />
                  {tab === 1 && !expanded && !mode ? '모듈을 드래그해 순서 변경' : '드래그로 회전'}
                  <b>·</b>스크롤로 확대
                </div>
              )}
            </>
          )}
          <Tool className="help" icon={CircleHelp} label="사용법" onClick={() => show('help')} />
        </div>
        {!expanded && (
          <Inspector
            {...{ d, tab, update, select, selected: active, open: show }}
            setTab={(i) => {
              setTab(i)
              if (i === 1) home()
            }}
          />
        )}
      </main>
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
      {modal && (
        <Modal title={titles[modal]} close={close}>
          {['left', 'right'].includes(modal) && (
            <PartChoices
              action={(m) => {
                const isLeft = modal === 'left'
                update({ modules: isLeft ? [m, ...d.modules] : [...d.modules, m] })
                select(isLeft ? 0 : d.modules.length)
                close()
                api.current?.resetZoom()
              }}
            />
          )}
          {modal === 'info' && (
            <>
              {fabrics.map((f) => (
                <section className="info" key={f.code}>
                  <strong>{f.name}</strong>
                  <p>{f.info}</p>
                </section>
              ))}
            </>
          )}
          {modal === 'help' && (
            <div className="tips">
              <p>
                <strong>둘러보기</strong>드래그 또는 방향 키로 회전하고, 스크롤이나 두 손가락으로
                확대하세요. 두 번 클릭하면 기본 시점으로 돌아옵니다.
              </p>
              <p>
                <strong>조립하기</strong>소파 양쪽의 + 버튼으로 모듈을 5개까지 연결하세요. 모듈 탭에서
                좌석을 끌거나 화살표로 옮길 수 있습니다.
              </p>
              <p>
                <strong>자세히 보기</strong>치수와 분해도를 번갈아 켜 보세요. 이미지 저장 버튼으로 현재
                시점을 PNG로 내보낼 수 있어요.
              </p>
              <p>
                <strong>실행 취소</strong>Ctrl 또는 ⌘와 Z를 누르세요. Shift를 함께 누르면 다시
                실행합니다.
              </p>
            </div>
          )}
          {modal === 'reset' && (
            <>
              <p>처음 구성과 기본 시점으로 돌아갑니다. 저장한 디자인은 유지됩니다.</p>
              <button
                className="primary"
                onClick={() => {
                  update(initial)
                  setTab(0)
                  home()
                  close()
                }}
              >
                초기화하기
              </button>
            </>
          )}
          {modal === 'save' && (
            <form onSubmit={save}>
              {thumb && <img className="thumb" alt="현재 디자인" src={thumb} />}
              <label>
                디자인 이름
                <input
                  required
                  autoFocus
                  autoComplete="off"
                  name="designName"
                  maxLength={36}
                  defaultValue={'Mellow Sofa ' + String(saved.length + 1).padStart(2, '0')}
                  onFocus={(e) => e.target.select()}
                />
              </label>
              <p>이 브라우저의 내 디자인에 저장됩니다.</p>
              <button className="primary">저장하기</button>
            </form>
          )}
          {modal === 'load' &&
            (!saved.length ? (
              <div className="empty">
                <FolderOpen size={32} />
                <p>아직 저장한 디자인이 없습니다.</p>
                <button className="primary" onClick={() => show('save')}>
                  현재 디자인 저장
                </button>
              </div>
            ) : (
              saved.map((s) => (
                <div key={s.id} className="saved">
                  <button
                    onClick={() => {
                      update(s.d)
                      home()
                      setTab(0)
                      close()
                    }}
                  >
                    {s.thumb && <img src={s.thumb} alt="" />}
                    <span>
                      {s.name}
                      <small>
                        {price(quote(s.d).total)} · {new Date(s.id).toLocaleDateString('ko-KR')}
                      </small>
                    </span>
                  </button>
                  <Tool
                    icon={Trash2}
                    label={s.name + ' 삭제'}
                    onClick={() => {
                      remove(s.id)
                      open('remove')
                    }}
                  />
                </div>
              ))
            ))}
          {modal === 'remove' && (
            <>
              <p>
                이 브라우저에 저장된 ‘{saved.find((s) => s.id === removeId)?.name}’ 디자인을 삭제할까요?
              </p>
              <button
                className="primary"
                onClick={() => {
                  if (write(readSaved().filter((s) => s.id !== removeId))) open('load')
                }}
              >
                삭제하기
              </button>
            </>
          )}
          {modal === 'quote' && (
            <>
              {thumb && <img className="thumb" src={thumb} alt="소파 미리 보기" />}
              <strong>Mellow Sofa</strong>
              <p>
                {width} × {depth} × {height} mm · {f.name} {f.colors[d.color][0]}
              </p>
              <div className="lines">
                {q.lines.map(([name, n, p]) => (
                  <div key={name}>
                    {name} × {n}
                    <span>{price(n * p)}</span>
                  </div>
                ))}
              </div>
              <div className="amount">
                예상 가격<strong>{price(q.total)}</strong>
              </div>
              <p>디자인 실험용으로 산정한 가상 견적입니다.</p>
              <div className="actions">
                <Tool icon={Download} label="이미지 저장" disabled={error} onClick={download}>
                  이미지 저장
                </Tool>
                <button className="primary" onClick={() => show('save')}>
                  디자인 저장
                </button>
              </div>
            </>
          )}
          {storageError && <p role="alert">{storageError}</p>}
        </Modal>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)

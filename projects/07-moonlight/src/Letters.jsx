import React, { useEffect, useRef, useState } from 'react'
import {
  X,
  ArrowLeft,
  Check,
  Mail,
  MailOpen,
  Feather,
  Download,
  Send,
  Trash2,
  Star,
  Lock,
  ChevronRight,
  BookOpen,
} from 'lucide-react'
import { artwork, letters, colors, stamps, dateLabel, emptyDraft, deliver } from './story'
import { drawStamp, stampViews, postcard } from './postcard'
import { sound } from './music'
const titles = {
  read: '이웃의 편지',
  write: '편지 쓰기',
  seal: '마음 담아 봉하기',
  sent: '배달 완료',
  archive: '내 편지함',
  view: '보낸 편지',
  guide: '별 조각 지도',
  chat: '우체국장 여울',
  visit: '숲속 친구의 이야기',
  sending: '배달 중',
}
function Stationery({ index, children }) {
  const color = colors[index]
  return (
    <div className="sheet" style={{ '--light': color.light, '--base': color.base, '--ink': color.ink }}>
      {children}
    </div>
  )
}
function Badge({ index }) {
  const ref = useRef()
  useEffect(() => {
    const img = new Image()
    const ctx = ref.current.getContext('2d')
    img.onload = () => {
      ctx.clearRect(0, 0, 150, 150)
      drawStamp(ctx, index, img, 23, 10, 114)
    }
    img.src = artwork(stampViews[index].name)
    return () => {
      img.onload = null
    }
  }, [index])
  return (
    <canvas ref={ref} className="badge" width="150" height="150" aria-label={stamps[index] + ' 우표'} />
  )
}
function Illustration({ friend }) {
  return <img className="ending" src={artwork('end-' + friend.id)} alt={friend.name + '의 뒷이야기'} />
}
function Reader({ friend, go, replied, draft }) {
  return (
    <div className="reader">
      <div className="friend">
        <img src={artwork(friend.id)} alt="" />
        <div>
          <small>{friend.address}에서 온 편지</small>
          <h2>{friend.title}</h2>
        </div>
      </div>
      <div className="letterBody">
        {friend.body.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <div className="signature">
          {friend.kind} {friend.name} 씀
        </div>
      </div>
      {replied && (
        <details>
          <summary>답장 뒤의 이야기</summary>
          <Illustration friend={friend} />
          <p>{friend.end}</p>
        </details>
      )}
      <button className="primary" onClick={() => go('write')}>
        <Feather />
        {draft ? '답장 이어 쓰기' : '답장 쓰기'}
      </button>
    </div>
  )
}
function Writer({ data, save, friend, go }) {
  const key = friend?.id || 'free'
  const draft = data.drafts[key] || emptyDraft(friend)
  const change = (delta) => save({ ...data, drafts: { ...data.drafts, [key]: { ...draft, ...delta } } })
  const [help, show] = useState(false)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        go('seal')
      }}
    >
      <h2>{friend ? friend.name + '에게 답장 쓰기' : '편지 쓰기'}</h2>
      <Stationery index={draft.color}>
        <div className="sheetTop">
          <label>
            받는 이{' '}
            {friend ? (
              <b>{friend.name}</b>
            ) : (
              <input
                aria-label="받는 이"
                required
                maxLength={14}
                placeholder="누구에게 쓸까요?"
                value={draft.to}
                onChange={(e) => change({ to: e.target.value })}
              />
            )}
          </label>
          <Badge index={draft.stamp} />
        </div>
        <textarea
          aria-label="편지 내용"
          value={draft.body}
          maxLength={240}
          rows={5}
          required
          placeholder="전하고 싶은 마음을 적어 보세요."
          onChange={(e) => change({ body: e.target.value })}
        />
        <div className="sheetBottom">
          <span>{draft.body.length} / 240</span>
          <label>
            보내는 이{' '}
            <input
              aria-label="보내는 이"
              placeholder="숲의 여행자"
              maxLength={12}
              value={draft.from}
              onChange={(e) => change({ from: e.target.value })}
            />
          </label>
        </div>
      </Stationery>
      {friend && !draft.body && (
        <button className="link hint" type="button" onClick={() => change({ body: friend.quick })}>
          첫 문장이 어렵다면 예시로 시작하기
        </button>
      )}
      <div className="select">
        <strong>편지지</strong>
        {colors.map((color, index) => (
          <button
            key={index}
            className="chip"
            type="button"
            style={{ backgroundColor: color.base }}
            aria-label={color.label}
            aria-pressed={draft.color === index}
            onClick={() => change({ color: index })}
          >
            {index === draft.color && <Check />}
          </button>
        ))}
      </div>
      <div className="select">
        <strong>우표</strong>
        {stamps.map((name, index) => {
          const locked = index === 3 && data.stars.length < 3
          return (
            <button
              className="pickStamp"
              key={name}
              type="button"
              onClick={() => {
                show(locked)
                if (!locked) change({ stamp: index })
              }}
              aria-pressed={index === draft.stamp}
              aria-label={name + ' 우표' + (locked ? ' 잠김' : '')}
              title={name}
            >
              <Badge index={index} />
              {locked && (
                <span>
                  <Lock />
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p className="fine">
        {help
          ? '숲에서 별 조각 세 개를 모으면 여울 우표가 열려요.'
          : '이 브라우저에만 보관돼요. 실제 우편은 보내지 않아요.'}
      </p>
      <button disabled={!draft.body.trim() || !draft.to.trim()} className="primary">
        미리 보기
        <ChevronRight />
      </button>
    </form>
  )
}
function DownloadButton({ card }) {
  const [label, set] = useState('그림엽서 저장')
  return (
    <button
      className="primary"
      disabled={label === '그리는 중…'}
      onClick={async () => {
        set('그리는 중…')
        try {
          await postcard(card)
          set('그림엽서 저장')
        } catch {
          set('다시 저장하기')
        }
      }}
    >
      <Download />
      {label}
    </button>
  )
}
function View({ card, remove }) {
  const [confirm, set] = useState(false)
  const friend = letters.find((l) => l.id === card.key)
  return (
    <>
      <h2>보낸 편지</h2>
      <Letter card={card} />
      {friend && <p className="after">{friend.end}</p>}
      <DownloadButton card={card} />
      {confirm ? (
        <div className="confirm">
          <span>이 편지를 지울까요?</span>
          <button onClick={() => set(false)}>취소</button>
          <button className="link" onClick={remove}>
            삭제하기
          </button>
        </div>
      ) : (
        <button className="link danger" onClick={() => set(true)}>
          <Trash2 />
          편지 삭제
        </button>
      )}
    </>
  )
}
function Letter({ card }) {
  return (
    <Stationery index={card.color}>
      <div className="sheetTop">
        <b>{card.to}에게</b>
        <Badge index={card.stamp} />
      </div>
      <p className="hand">{card.body}</p>
      <div className="sheetBottom">
        <small>{dateLabel(card.time || Date.now())}</small>
        <b>{card.from || '숲의 여행자'} 씀</b>
      </div>
    </Stationery>
  )
}
function Archive({ data, go, read, first }) {
  const [tab, setTab] = useState(first || 0)
  return (
    <>
      <h2>내 편지함</h2>
      <div className="tabs">
        {['받은 편지', '보낸 편지', '쓰던 편지'].map((name, i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => setTab(i)}>
            {name} {[letters.length, data.saved.length, Object.keys(data.drafts).length][i]}
          </button>
        ))}
      </div>
      <div className="entries">
        {tab === 0 &&
          letters.map((l) => (
            <button className="entry" key={l.id} onClick={() => read(l)}>
              <img src={artwork(l.id)} alt="" />
              <span>
                <b>{l.title}</b>
                <small>
                  {l.kind} {l.name}
                </small>
              </span>
              {data.read.includes(l.id) ? <MailOpen /> : <Mail />}
            </button>
          ))}
        {tab === 1 &&
          (data.saved.length ? (
            data.saved.map((card) => (
              <button key={card.time} className="entry" onClick={() => go('view', { card, tab: 1 })}>
                <Badge index={card.stamp} />
                <span>
                  <b>{card.to}에게</b>
                  <small>{dateLabel(card.time)}</small>
                </span>
                <ChevronRight />
              </button>
            ))
          ) : (
            <p className="empty">아직 부친 편지가 없어요.</p>
          ))}
        {tab === 2 &&
          (Object.entries(data.drafts).length ? (
            Object.entries(data.drafts).map(([key, d]) => (
              <button
                key={key}
                className="entry"
                onClick={() => go('write', { friend: letters.find((l) => l.id === key), tab: 2 })}
              >
                <Feather />
                <span>
                  <b>{d.to || '이름 없는 편지'}</b>
                  <small>{d.body || '아직 비어 있어요.'}</small>
                </span>
                <ChevronRight />
              </button>
            ))
          ) : (
            <p className="empty">쓰다 만 편지가 없어요.</p>
          ))}
      </div>
      <button className="primary" onClick={() => go('write', { tab })}>
        <Feather />
        편지 쓰기
      </button>
    </>
  )
}
export function Dialog({ page, setPage, close, data, save, quiet, home, enter }) {
  const ref = useRef()
  const { view, friend, card, tab } = page
  const key = friend?.id || 'free'
  const draft = data.drafts[key]
  const go = (next, params = page) => {
    sound('paper')
    setPage({ ...params, view: next })
  }
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    const el = ref.current
    el.scrollTop = 0
    el.focus({ preventScroll: true })
    if (view !== 'sending') return
    const timer = setTimeout(
      () => {
        setPage({ ...page, view: 'sent' })
        sound('sent')
      },
      quiet ? 120 : 1650,
    )
    return () => clearTimeout(timer)
  }, [view, quiet])
  function post() {
    const item = {
      ...draft,
      to: draft.to.trim(),
      body: draft.body.trim(),
      from: draft.from.trim(),
      time: Date.now(),
      key,
    }
    if (friend) {
      const next = new Image()
      next.src = artwork('end-' + friend.id)
    }
    sound('seal')
    save(deliver(data, key, item))
    setPage({ ...page, view: 'sending', card: item })
  }
  const back =
    view === 'seal'
      ? 'write'
      : view === 'view'
        ? 'archive'
        : view === 'write' && friend && tab !== 2
          ? 'read'
          : tab != null && ['read', 'write'].includes(view)
            ? 'archive'
            : null
  const sending = view === 'sending'
  return (
    <dialog
      ref={ref}
      className={'window ' + view}
      aria-label={titles[view]}
      onCancel={(e) => {
        e.preventDefault()
        if (!sending) close()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !sending) close()
      }}
    >
      {view === 'read' && (
        <div className="unfold" aria-hidden="true">
          <div className="pocket">
            <i />
            <div className="flap" />
            <div className="slip" />
          </div>
        </div>
      )}
      <div key={view} className="paper">
        {!sending && (
          <button aria-label="닫기" className="close" onClick={close}>
            <X />
          </button>
        )}
        {back && (
          <button
            aria-label="이전"
            className="back"
            onClick={() => go(back, back === 'archive' ? { tab } : page)}
          >
            <ArrowLeft />
          </button>
        )}
        {view === 'read' && (
          <Reader {...{ friend, go, draft }} replied={data.saved.some((a) => a.key === key)} />
        )}
        {view === 'write' && <Writer {...{ data, save, friend, go }} />}
        {view === 'seal' && (
          <>
            <h2>이대로 부칠까요?</h2>
            <Letter card={draft} />
            <button className="primary" onClick={post}>
              <Send />
              우체통에 넣기
            </button>
            <button className="link" onClick={() => go('write')}>
              다시 쓰기
            </button>
          </>
        )}
        {sending && (
          <div className="flight">
            <img src={artwork('envelope')} alt="편지를 봉해 배달하고 있어요" />
          </div>
        )}
        {view === 'sent' && (
          <>
            {friend ? (
              <Illustration friend={friend} />
            ) : (
              <img className="recipient" src={artwork('fox')} alt="" />
            )}
            <h2>{friend ? friend.name + '에게 답장이 닿았어요' : '편지를 보관했어요'}</h2>
            <p className="after">
              {friend
                ? friend.end
                : '여울이 달빛 소인을 찍어 내 편지함에 넣어 두었어요. 엽서를 저장해서 직접 마음을 전해 보세요.'}
            </p>
            <DownloadButton card={card} />
            <button className="link" onClick={() => go('archive', { tab: 1 })}>
              보낸 편지 보기
            </button>
            {friend && (
              <button className="link" onClick={home}>
                숲에서 {friend.name} 만나기
              </button>
            )}
          </>
        )}
        {view === 'view' && (
          <View
            card={card}
            remove={() => {
              save({ ...data, saved: data.saved.filter((c) => c.time !== card.time) })
              go('archive', { tab: 1 })
            }}
          />
        )}
        {view === 'archive' && (
          <Archive
            data={data}
            first={tab}
            go={go}
            read={(l) => {
              if (!data.read.includes(l.id)) save({ ...data, read: [...data.read, l.id] })
              go('read', { friend: l, tab: 0 })
            }}
          />
        )}
        {view === 'guide' && (
          <>
            <h2>별 조각 지도</h2>
            <p>
              숲에 흩어진 별 조각을 모으면
              <br />
              여울이 그려진 특별한 우표가 열려요.
            </p>
            <div className="clues">
              {['밤하늘의 노란 초승달', '연못에 떠 있는 하얀 수련', '불이 켜진 우체국 창문'].map(
                (v, i) => (
                  <div key={v}>
                    <Star fill={data.stars.includes(i) ? '#ffcf62' : 'none'} />
                    {v}
                    {data.stars.includes(i) && <Check />}
                  </div>
                ),
              )}
            </div>
            <button className="primary" onClick={home}>
              숲 둘러보기
            </button>
          </>
        )}
        {view === 'visit' && (
          <>
            <Illustration friend={friend} />
            <h2>
              {friend.kind} {friend.name}의 소식
            </h2>
            <p className="after">{friend.end}</p>
            <button className="primary" onClick={() => go('read', { friend })}>
              <MailOpen />
              편지 다시 읽기
            </button>
          </>
        )}
        {view === 'chat' && (
          <>
            <img className="recipient" src={artwork('fox')} alt="" />
            <h2>우체국장 여울</h2>
            <p className="after">
              {data.saved.length
                ? '편지를 맡겨 줘서 고마워요. 답장을 쓴 친구에게는 그 뒤에 어떤 일이 생겼는지, 편지를 다시 펼쳐 보면 알 수 있답니다.'
                : '안녕하세요! 이 숲에선 아직 만나지 못한 친구에게도 편지를 보낼 수 있어요. 책상 위 봉투를 하나 골라 볼래요?'}
            </p>
            <button className="primary" onClick={enter}>
              <BookOpen />
              편지 고르기
            </button>
            <button className="link" onClick={() => go('guide', {})}>
              <Star />별 조각 이야기
            </button>
          </>
        )}
      </div>
    </dialog>
  )
}

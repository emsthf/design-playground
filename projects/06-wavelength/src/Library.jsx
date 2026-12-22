import React, { useState, useRef, useEffect } from 'react'
import { X, Trash2, Plus, Download, Save } from 'lucide-react'
import { blank, presets } from './pattern'
import { render } from './audio'

const titles = {
  library: 'Pattern bank',
  save: 'Save pattern',
  export: 'Export WAV',
  guide: 'Quick guide',
}
export default function Library({ kind, close, load, save, remove, patterns, p, volume, notify }) {
  const ref = useRef()
  const [name, setName] = useState(p.name)
  const [bars, count] = useState(4)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [del, ask] = useState(null)
  useEffect(() => {
    const d = ref.current
    d.showModal()
    return () => d.close()
  }, [])
  async function download() {
    setPending(true)
    try {
      const blob = await render(p, volume, bars)
      if (!ref.current) return
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.href = url
      link.download = p.name + '-' + p.bpm + 'bpm-' + bars + 'bar.wav'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      close()
      notify('WAV exported')
    } catch {
      setPending(false)
      setError('렌더링에 실패했어요. 마디 수를 줄여 다시 시도하세요.')
    }
  }
  const overwrite = patterns.some((a) => a.name === name.trim())
  const disabled =
    volume === 0 ||
    !p.rows.some((r, i) => !p.mute[i] && r.some(Boolean) && (i === 4 ? p.synth : p.drums) > 0)
  return (
    <dialog
      className="popup"
      aria-label={titles[kind]}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inner">
        <div className="title">
          <h2>{titles[kind]}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {kind === 'library' && (
          <>
            <button className="new" onClick={() => load(blank())}>
              <Plus />
              New pattern
            </button>
            {[
              [patterns, 'My patterns'],
              [presets, 'Factory presets'],
            ].map(([items, title], bank) => (
              <div key={title}>
                <h3>{title}</h3>
                {!items.length && <p>Save를 누르면 여기에 패턴이 저장됩니다.</p>}
                {items.map((a, i) => (
                  <div className="entry" key={i}>
                    {!bank && del === i ? (
                      <>
                        <span>저장한 패턴을 삭제할까요?</span>
                        <button onClick={() => ask(null)}>취소</button>
                        <button
                          onClick={() => {
                            if (!remove(i)) setError('저장소 권한을 확인하세요.')
                            ask(null)
                          }}
                        >
                          삭제
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => load(a)}>
                          <span>{a.name}</span>
                          <small>{a.bpm} BPM</small>
                        </button>
                        {!bank && (
                          <button aria-label={'Delete ' + a.name} onClick={() => ask(i)}>
                            <Trash2 />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))}
            <p>패턴을 바꿔도 Undo로 이전 작업을 복원할 수 있어요.</p>
          </>
        )}
        {kind === 'save' && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) return
              if (!save(name.trim())) setError('저장 공간이나 브라우저 권한을 확인하세요.')
            }}
          >
            <label htmlFor="patch">Pattern name</label>
            <input
              id="patch"
              autoFocus
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <p>
              {overwrite
                ? '이름이 같은 내 패턴을 덮어씁니다.'
                : '음색과 리듬, 믹서 설정을 이 브라우저에 저장합니다.'}
            </p>
            <button className="action" disabled={!name.trim()}>
              <Save />
              {overwrite ? 'Overwrite' : 'Save pattern'}
            </button>
          </form>
        )}
        {kind === 'export' && (
          <>
            <h3>
              {p.name} · {p.bpm} BPM
            </h3>
            <div className="lengths">
              {[1, 2, 4, 8, 16].map((n) => (
                <button key={n} onClick={() => count(n)} aria-pressed={n === bars} disabled={pending}>
                  {n}
                </button>
              ))}
            </div>
            <p>
              {bars}마디 · {((bars * 240) / p.bpm).toFixed(2)}초 · 44.1 kHz / 16-bit stereo
              <br />
              {disabled
                ? '음소거와 볼륨, 활성화된 스텝을 확인하세요.'
                : '현재 믹서와 마스터 볼륨을 적용해 루프로 저장합니다.'}
            </p>
            <button className="action" disabled={disabled || pending} onClick={download}>
              <Download />
              {pending ? 'Rendering…' : 'Download WAV'}
            </button>
          </>
        )}
        {kind === 'guide' && (
          <div className="guide">
            <h3>Play · Space</h3>
            <p>
              주황색 키 또는 스페이스바로 재생과 일시정지를 전환합니다. Stop은 처음으로 돌아갑니다.
              화면의 패턴 이름을 누르면 다른 곡을 열 수 있습니다.
            </p>
            <h3>Perform · A W S E D …</h3>
            <p>
              건반에 새긴 글쇠로 연주하거나 손가락으로 건반을 쓸어 보세요. Z와 X로 옥타브를 바꾸고, 숫자
              1~4로 드럼을 칩니다. 여러 음을 함께 누를 수 있어요.
            </p>
            <h3>Sequence · 16 steps</h3>
            <p>
              패드를 누르거나 가로로 드래그해 박자를 그립니다. 신스 칸에는 마지막으로 연주한 음이
              입력됩니다. 음을 바꾸려면 칸을 끄고 새 음을 연주한 후 다시 켜세요. 트랙 이름은 미리 듣기,
              M은 음소거입니다.
            </p>
            <h3>Record · R</h3>
            <p>
              Rec을 누르면 루프가 시작되고 연주한 음이 가장 가까운 16분음표에 추가됩니다. 화음은 한 칸에
              6음까지 들어갑니다. Rec을 다시 누르면 녹음만 끝납니다. Undo로 한 번의 녹음을 되돌립니다.
            </p>
            <h3>Sound · BPM</h3>
            <p>
              노브와 템포 숫자를 위아래로 드래그하세요. Shift를 누르면 미세 조절, 더블 클릭하면
              기본값으로 복귀합니다. 선택한 노브는 방향키로도 조절됩니다. 파형을 누르면 주파수 화면으로
              바뀝니다.
            </p>
            <h3>Memory · WAV</h3>
            <p>
              Save로 내 패턴을 보관하고 Load로 꺼냅니다. WAV는 현재 시퀀스를 소리 파일로 저장합니다.
              브라우저 데이터를 지우면 내 패턴도 지워집니다.
            </p>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </dialog>
  )
}

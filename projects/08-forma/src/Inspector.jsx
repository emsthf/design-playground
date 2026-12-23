import React from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  Info,
  Trash2,
  SwatchBook,
  SlidersHorizontal,
  Blocks,
} from 'lucide-react'
import { fabrics, finishes, layouts, parts, quote, price, widthOf, move, hasBack } from './config'
import { swatch } from './materials'

const images = new Map()
function Sample({ fabric, index, chosen, action, name }) {
  const id = fabric + '-' + index
  if (!images.has(id)) images.set(id, swatch(fabric, index))
  return (
    <button className="sample" title={name} aria-label={name} aria-pressed={chosen} onClick={action}>
      <img draggable="false" src={images.get(id)} alt="" />
      {chosen && (
        <span>
          <Check size={13} strokeWidth={3} />
        </span>
      )}
    </button>
  )
}
export function Fabric({ d, update, open }) {
  const f = fabrics[d.fabric]
  return (
    <>
      <section>
        <h2>
          패브릭
          <button className="action" aria-label="소재 정보" onClick={() => open('info')}>
            <Info size={16} />
          </button>
        </h2>
        <div className="segments">
          {fabrics.map((f, i) => (
            <button key={i} onClick={() => update({ fabric: i })} aria-pressed={d.fabric === i}>
              {f.name}
            </button>
          ))}
        </div>
        <div className="samples">
          {f.colors.map(([name], i) => (
            <Sample
              key={i}
              fabric={d.fabric}
              index={i}
              name={name}
              chosen={d.color === i}
              action={() => update({ color: i })}
            />
          ))}
        </div>
        <div className="current">
          <strong>{f.colors[d.color][0]}</strong>{' '}
          <small>
            {f.code}–0{d.color + 1}
          </small>
        </div>
      </section>
      <section>
        <h2>
          다리 마감<span>{finishes[d.legs][0]}</span>
        </h2>
        <div className="samples legs">
          {finishes.map(([name], i) => (
            <Sample
              key={i}
              fabric={3}
              index={i}
              name={name}
              chosen={d.legs === i}
              action={() => update({ legs: i })}
            />
          ))}
        </div>
      </section>
    </>
  )
}

export function Plan({ list }) {
  const w = list.reduce((n, key) => n + widthOf(key) / 100, 0)
  let x = 0.3
  return (
    <svg
      className="plan"
      viewBox={'0 0 ' + (w + 0.6) + ' 17'}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {list.map((key, i) => {
        const start = x,
          a = widthOf(key) / 100
        x += a
        return (
          <g
            key={i}
            transform={'translate(' + start + ' .4)'}
            stroke="currentColor"
            strokeWidth=".56"
            fill="none"
          >
            <rect x=".3" width={a - 0.6} height={parts[key].depth / 100} rx="1.1" />
            {hasBack(key) && <path d={'M.3 2.8h' + (a - 0.6)} />}
            {key === 'table' && <path d="M1 6l2-2m-2 4l2-2" />}
          </g>
        )
      })}
    </svg>
  )
}
export function PartChoices({ current, action }) {
  return (
    <div className="choices">
      {Object.entries(parts).map(([key, p]) => (
        <button key={key} aria-pressed={current === key} onClick={() => action(key)}>
          <Plan list={[key]} />
          {p.name}
        </button>
      ))}
    </div>
  )
}
function Modules({ d, update, selected, select, open }) {
  const list = d.modules,
    key = list[selected]
  function shift(index) {
    update({ modules: move(list, selected, index) })
    select(index)
  }
  return (
    <>
      <section>
        <h2>기본 구성</h2>
        <div className="layouts">
          {layouts.map(([name, list]) => (
            <button
              key={name}
              onClick={() => {
                update({ modules: list })
                select(0)
              }}
              aria-pressed={list.join() === d.modules.join()}
            >
              <Plan list={list} />
              {name}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>
          모듈 편집<span>{list.length} / 5</span>
        </h2>
        <p>소파에서 옮길 모듈을 잡고 좌우로 드래그하세요.</p>
        <div className="rail">
          {list.map((m, i) => (
            <button
              aria-label={i + 1 + '번 ' + parts[m].name}
              onClick={() => select(i)}
              key={i}
              aria-pressed={i === selected}
            >
              <Plan list={[m]} />
              {i + 1}
            </button>
          ))}
          {list.length < 5 && (
            <button aria-label="오른쪽 모듈 추가" onClick={() => open('right')}>
              <Plus size={18} />
            </button>
          )}
        </div>
        <div className="editRow">
          <strong>
            {selected + 1}번 · {parts[key].name}
          </strong>
          <button aria-label="왼쪽으로 이동" disabled={!selected} onClick={() => shift(selected - 1)}>
            <ChevronLeft size={18} />
          </button>
          <button
            aria-label="오른쪽으로 이동"
            disabled={selected === list.length - 1}
            onClick={() => shift(selected + 1)}
          >
            <ChevronRight size={18} />
          </button>
          <button
            aria-label="선택한 모듈 삭제"
            disabled={list.length === 1}
            onClick={() => {
              update({ modules: list.filter((_, i) => i !== selected) })
              select(Math.max(0, selected - 1))
            }}
          >
            <Trash2 size={17} />
          </button>
        </div>
        <PartChoices
          current={key}
          action={(m) => update({ modules: list.map((k, i) => (i === selected ? m : k)) })}
        />
      </section>
    </>
  )
}
function Options({ d, update }) {
  return (
    <>
      <section>
        <h2>팔걸이</h2>
        {['left', 'right'].map((k, i) => (
          <div className="setting" key={k}>
            <div>
              <strong>{i ? '오른쪽' : '왼쪽'} 팔걸이</strong>
              <small>폭 200 mm · {price(180000)}</small>
            </div>
            <button
              role="switch"
              aria-label={(i ? '오른쪽' : '왼쪽') + ' 팔걸이'}
              aria-checked={d[k]}
              onClick={() => update({ [k]: !d[k] })}
            >
              <span />
            </button>
          </div>
        ))}
      </section>
      <section>
        <h2>장식 쿠션</h2>
        <p>
          {d.modules.some(hasBack)
            ? '아이보리와 스트라이프 쿠션을 차례로 놓습니다.'
            : '등받이가 있는 좌석에 쿠션을 놓을 수 있어요.'}
        </p>
        <div className="segments">
          {['없음', '1개', '2개'].map((n, i) => (
            <button
              key={n}
              disabled={!!i && !d.modules.some(hasBack)}
              aria-pressed={d.pillows === i}
              onClick={() => update({ pillows: i })}
            >
              {n}
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
const tabs = [
  ['소재', SwatchBook, Fabric],
  ['모듈', Blocks, Modules],
  ['옵션', SlidersHorizontal, Options],
]
export default function Inspector(props) {
  const { tab, setTab, open, d } = props
  const Current = tabs[tab][2]
  return (
    <aside>
      <nav aria-label="디자인 편집">
        {tabs.map(([name, Icon], i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => setTab(i)}>
            <Icon size={19} />
            {name}
          </button>
        ))}
      </nav>
      <div className="fields" key={tab}>
        <Current {...props} />
      </div>
      <footer>
        <div className="amount">
          <button onClick={() => open('quote')}>
            예상 가격 <Info size={15} />
          </button>
          <strong>{price(quote(d).total)}</strong>
        </div>
        <button className="primary" onClick={() => open('quote')}>
          구성 확인하기
          <ArrowRight size={20} />
        </button>
      </footer>
    </aside>
  )
}

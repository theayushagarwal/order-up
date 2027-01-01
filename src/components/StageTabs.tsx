import { useRef, type KeyboardEvent } from 'react'
import { FOCUSES, FOCUS_NAMES, type Focus } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'

export const tabId = (focus: Focus) => `tab-${focus}`
export const panelId = (focus: Focus) => `panel-${focus}`

/** The phone's tabs. The arrow keys move between them, as screen readers expect. */
export function StageTabs() {
  const columns = useOrderStore((state) => state.kitchen.columns)
  const { focus, setFocus } = useViewStore()
  const listRef = useRef<HTMLDivElement>(null)

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    const next = (FOCUSES.indexOf(focus) + step + FOCUSES.length) % FOCUSES.length
    setFocus(FOCUSES[next])
    listRef.current?.querySelectorAll('button')[next].focus()
  }

  return (
    <div ref={listRef} role="tablist" aria-label="Board" onKeyDown={onKeyDown} className="flex shrink-0 justify-between bg-bottle-deep px-3">
      {FOCUSES.map((item) => (
        <button
          key={item}
          id={tabId(item)}
          role="tab"
          aria-selected={focus === item}
          aria-controls={panelId(item)}
          tabIndex={focus === item ? 0 : -1}
          onClick={() => setFocus(item)}
          className={`min-h-12 border-b-4 px-1.5 whitespace-nowrap transition-colors ${focus === item ? 'border-copper font-bold' : 'border-transparent text-steel'}`}
        >
          {FOCUS_NAMES[item]}
          {item !== 'overview' && <span className="ml-1 tabular-nums">{columns[item].length}</span>}
        </button>
      ))}
    </div>
  )
}

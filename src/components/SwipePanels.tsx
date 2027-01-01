import { useEffect, useRef, type ReactNode, type UIEvent } from 'react'
import { useLessMotion } from '../hooks/useMedia'
import { FOCUSES, type Focus } from '../store/types'
import { useViewStore } from '../store/useViewStore'
import { panelId, tabId } from './StageTabs'

const SETTLED = 90 // milliseconds without scrolling

/**
 * The phone's four panels side by side. A swipe is a normal sideways scroll that
 * snaps to a panel, and while it moves, the camera travels along with it.
 */
export function SwipePanels({ children }: { children: (focus: Focus) => ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const lessMotion = useLessMotion()
  const { focus, setFocus, setTravel, setLift } = useViewStore()

  // A tab, or a station in the kitchen, was picked: slide to its panel.
  useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const left = FOCUSES.indexOf(focus) * box.clientWidth
    if (Math.abs(box.scrollLeft - left) > 2) box.scrollTo({ left, behavior: lessMotion ? 'instant' : 'smooth' })
    if (box.clientWidth === 0) setTravel(FOCUSES.indexOf(focus))
  }, [focus, lessMotion, setTravel])

  useEffect(() => () => clearTimeout(timer.current), [])

  const onScroll = ({ currentTarget: box }: UIEvent<HTMLDivElement>) => {
    const travel = box.scrollLeft / box.clientWidth
    setTravel(travel)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setFocus(FOCUSES[Math.round(travel)]), SETTLED)
  }

  return (
    <div ref={boxRef} onScroll={onScroll} className="flex min-h-0 grow snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
      {FOCUSES.map((item) => (
        <div
          key={item}
          id={panelId(item)}
          role="tabpanel"
          aria-labelledby={tabId(item)}
          inert={focus !== item}
          onScroll={(event) => {
            event.stopPropagation()
            setLift(Math.min(event.currentTarget.scrollTop / 400, 1))
          }}
          className="w-full shrink-0 snap-start snap-always overflow-y-auto pb-24"
        >
          {children(item)}
        </div>
      ))}
    </div>
  )
}

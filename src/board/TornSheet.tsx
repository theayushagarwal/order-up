import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Stage } from '../kitchen/types'

const STRIPS = 10
const LASTS = 760 // milliseconds, the same as --tear-time in ticket.css

type Props = {
  stage: Stage
  onGone: () => void
  children: ReactNode
}

/**
 * The copy that tears off. A flat element can't bend, so the sheet is cut into
 * strips. Each strip hangs from the one above it and turns a little more, and
 * together they look like one curling piece of paper.
 */
export function TornSheet({ stage, onGone, children }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  const goneRef = useRef(onGone)
  goneRef.current = onGone

  // The strips need the ticket's real height, which depends on how long the title is.
  useLayoutEffect(() => setHeight(sheetRef.current?.offsetHeight ?? 0), [])

  useEffect(() => {
    const timer = setTimeout(() => goneRef.current(), LASTS)
    return () => clearTimeout(timer)
  }, [])

  const stripHeight = height / STRIPS

  // Build from the bottom strip up, so every strip contains the ones below it.
  let strips: ReactNode = null
  for (let i = STRIPS - 1; i >= 0; i--) {
    strips = (
      <div className="strip" style={{ '--i': i } as CSSProperties}>
        <div className={`strip__front sheet--${stage}`}>
          <div className="strip__print" style={{ height, transform: `translateY(${-i * stripHeight}px)` }}>
            {children}
          </div>
        </div>
        <div className={`strip__back sheet--${stage}`} />
        {strips}
      </div>
    )
  }

  return (
    <div
      ref={sheetRef}
      className="torn"
      aria-hidden="true"
      inert
      style={{ '--strip': `${stripHeight}px`, '--strips': STRIPS } as CSSProperties}
    >
      {strips}
    </div>
  )
}

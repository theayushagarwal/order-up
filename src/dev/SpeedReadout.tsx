import { useEffect, useRef } from 'react'

/**
 * Shows how smooth the last two seconds were. It is only in builds made with
 * VITE_SPEED=1, for testing on a real phone. The normal build leaves it out.
 */
export function SpeedReadout() {
  const boxRef = useRef<HTMLOutputElement>(null)

  useEffect(() => {
    let frames: number[] = []
    let last = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      frames.push(now - last)
      last = now
      const total = frames.reduce((sum, ms) => sum + ms, 0)
      if (total > 2000 && boxRef.current) {
        const perSecond = Math.round((frames.length / total) * 1000)
        boxRef.current.textContent = `${perSecond} frames a second, slowest ${Math.round(Math.max(...frames))} ms`
        frames = []
      }
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <output
      ref={boxRef}
      style={{ position: 'fixed', left: 0, bottom: 0, zIndex: 9, padding: '4px 8px', background: '#fff', pointerEvents: 'none' }}
    >
      measuring
    </output>
  )
}

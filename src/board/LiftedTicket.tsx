import { useEffect, useRef } from 'react'
import { useDragDropMonitor } from '@dnd-kit/react'
import type { Chef, Order, Stage } from '../kitchen/types'
import { Copies } from './Copies'
import { TicketFace } from './TicketFace'
import { prefersLessMotion } from './hooks'

type Props = { order: Order; chefs: Chef[]; stage: Stage; today: string }

/**
 * The ticket in your hand. It hangs from the finger like real paper: moving
 * sideways makes it swing, and a spring brings it back to rest.
 */
export function LiftedTicket({ order, chefs, stage, today }: Props) {
  const paperRef = useRef<HTMLDivElement>(null)
  const x = useRef<number | null>(null)

  useDragDropMonitor({
    onDragMove: ({ operation }) => {
      x.current = operation.position.current.x
    },
  })

  useEffect(() => {
    if (prefersLessMotion()) return
    let frame = 0
    let lastX: number | null = null
    let angle = 0
    let speed = 0

    const step = () => {
      const moved = lastX === null || x.current === null ? 0 : x.current - lastX
      lastX = x.current
      const target = Math.max(-16, Math.min(16, moved * 1.1))
      speed = (speed + (target - angle) * 0.12) * 0.82
      angle += speed
      paperRef.current?.style.setProperty('--swing', `${angle.toFixed(2)}deg`)
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="ticket ticket--lifted">
      <div className="paper" ref={paperRef}>
        <Copies stage={stage}>
          <TicketFace
            order={order}
            chefName={chefs.find((c) => c.id === order.chefId)?.name ?? ''}
            stage={stage}
            today={today}
          />
        </Copies>
      </div>
    </div>
  )
}

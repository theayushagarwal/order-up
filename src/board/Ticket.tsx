import { memo, useRef, useState, type PointerEvent } from 'react'
import { useDraggable } from '@dnd-kit/react'
import { nextStage } from '../kitchen/kitchenReducer'
import { STAGE_NAMES, type Order, type Stage } from '../kitchen/types'
import { Copies } from './Copies'
import { TicketFace } from './TicketFace'
import { TornSheet } from './TornSheet'
import { prefersLessMotion } from './hooks'

type Props = {
  order: Order
  chefName: string
  stage: Stage
  today: string
  tornFrom?: Stage // set right after a drop: this copy still has to tear off
  onLanded: () => void
  onMove: (id: string, to: Stage) => void
  onEdit: (id: string) => void
}

const MAX_TILT = 7 // degrees

export const Ticket = memo(function Ticket(props: Props) {
  const { order, chefName, stage, today, tornFrom, onLanded, onMove, onEdit } = props
  const { ref, isDragging } = useDraggable({ id: order.id, data: { title: order.title } })
  const paperRef = useRef<HTMLDivElement>(null)
  // After pressing Start or Serve the ticket stays put until its top copy is gone.
  const [leavingTo, setLeavingTo] = useState<Stage | null>(null)

  const advance = () => {
    const to = nextStage(stage)
    if (!to || leavingTo) return
    if (prefersLessMotion()) onMove(order.id, to)
    else setLeavingTo(to)
  }

  // With a mouse, the paper leans towards the pointer. Writing CSS variables
  // straight to the element keeps React out of it, so nothing re-renders.
  const lean = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !paperRef.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    paperRef.current.style.setProperty('--lean-x', `${(-y * MAX_TILT).toFixed(2)}deg`)
    paperRef.current.style.setProperty('--lean-y', `${(x * MAX_TILT).toFixed(2)}deg`)
    paperRef.current.style.setProperty('--shine', x.toFixed(2))
  }
  const settle = () => {
    for (const name of ['--lean-x', '--lean-y', '--shine']) paperRef.current?.style.removeProperty(name)
  }

  const face = (
    <TicketFace
      order={order}
      chefName={chefName}
      stage={stage}
      today={today}
      onAdvance={advance}
      onEdit={() => onEdit(order.id)}
    />
  )
  const tearing = leavingTo ? stage : tornFrom
  const shownStage = leavingTo ?? stage

  return (
    <li
      ref={ref}
      className="ticket"
      data-dragging={isDragging || undefined}
      data-landing={tornFrom ? true : undefined}
      onPointerMove={lean}
      onPointerLeave={settle}
      aria-roledescription={`order in ${STAGE_NAMES[stage]}, draggable`}
    >
      <div className="paper" ref={paperRef}>
        <Copies stage={shownStage}>
          {leavingTo ? (
            <TicketFace order={order} chefName={chefName} stage={leavingTo} today={today} />
          ) : (
            face
          )}
        </Copies>
        {tearing && (
          <TornSheet
            stage={tearing}
            onGone={leavingTo ? () => onMove(order.id, leavingTo) : onLanded}
          >
            <TicketFace order={order} chefName={chefName} stage={tearing} today={today} />
          </TornSheet>
        )}
      </div>
    </li>
  )
})

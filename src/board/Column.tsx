import { pointerIntersection } from '@dnd-kit/collision'
import { useDroppable } from '@dnd-kit/react'
import { STAGE_NAMES, type Kitchen, type Stage } from '../kitchen/types'
import type { Landing } from './Board'
import { Ticket } from './Ticket'

type Props = {
  stage: Stage
  kitchen: Kitchen
  today: string
  showHeading: boolean
  landing: Landing | null
  onLanded: () => void
  onMove: (id: string, to: Stage) => void
  onEdit: (id: string) => void
}

const EMPTY_TEXT: Record<Stage, string> = {
  todo: 'No orders waiting. Add one with New order.',
  progress: 'Nothing cooking. Press Start on an order, or drag it here.',
  served: 'Nothing served yet. Finished orders land here.',
}

export function Column({ stage, kitchen, today, showHeading, landing, onLanded, onMove, onEdit }: Props) {
  const { ref, isDropTarget } = useDroppable({
    id: stage,
    data: { stage },
    collisionDetector: pointerIntersection,
  })
  const ids = kitchen.columns[stage]

  return (
    <section
      ref={ref}
      className="column"
      data-over={isDropTarget || undefined}
      aria-label={`${STAGE_NAMES[stage]}, ${ids.length} orders`}
    >
      {showHeading && (
        <h2>
          {STAGE_NAMES[stage]} <span>{ids.length}</span>
        </h2>
      )}
      <div className="rail" />
      {ids.length === 0 && <p className="column__empty">{EMPTY_TEXT[stage]}</p>}
      <ul>
        {ids.map((id) => (
          <Ticket
            key={id}
            order={kitchen.orders[id]}
            chefName={kitchen.chefs.find((c) => c.id === kitchen.orders[id].chefId)?.name ?? ''}
            stage={stage}
            today={today}
            tornFrom={landing?.id === id ? landing.from : undefined}
            onLanded={onLanded}
            onMove={onMove}
            onEdit={onEdit}
          />
        ))}
      </ul>
    </section>
  )
}

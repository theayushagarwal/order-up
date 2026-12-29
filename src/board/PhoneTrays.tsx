import { CollisionPriority } from '@dnd-kit/abstract'
import { pointerIntersection } from '@dnd-kit/collision'
import { useDroppable } from '@dnd-kit/react'
import { STAGES, STAGE_NAMES, type Stage } from '../kitchen/types'

/** A phone shows one column at a time, so the stages appear as trays during a drag. */
export function PhoneTrays() {
  return (
    <div className="trays">
      {STAGES.map((stage) => (
        <Tray key={stage} stage={stage} />
      ))}
    </div>
  )
}

function Tray({ stage }: { stage: Stage }) {
  const { ref, isDropTarget } = useDroppable({
    id: `tray-${stage}`,
    data: { stage },
    // Only the fingertip counts. The ticket itself is wide enough to touch all three trays.
    collisionDetector: pointerIntersection,
    collisionPriority: CollisionPriority.Highest, // a tray wins over the column behind it
  })
  return (
    <div ref={ref} className={`tray sheet--${stage}`} data-over={isDropTarget || undefined}>
      {STAGE_NAMES[stage]}
    </div>
  )
}

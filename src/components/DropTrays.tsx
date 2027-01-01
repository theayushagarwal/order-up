import { CollisionPriority } from '@dnd-kit/abstract'
import { pointerIntersection } from '@dnd-kit/collision'
import { useDroppable } from '@dnd-kit/react'
import { STAGES, STAGE_NAMES, type Stage } from '../store/types'
import { PAPER } from './OrderCard'

/** A phone shows one column at a time, so the stages appear as trays during a drag. */
export const DropTrays = () => (
  <div data-trays className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 gap-1.5 bg-bottle-deep p-2.5 pb-[calc(0.6rem+env(safe-area-inset-bottom))]">
    {STAGES.map((stage) => (
      <Tray key={stage} stage={stage} />
    ))}
  </div>
)

function Tray({ stage }: { stage: Stage }) {
  const { ref, isDropTarget } = useDroppable({
    id: `tray-${stage}`,
    data: { stage },
    // Only the fingertip counts. The ticket itself is wide enough to touch all three trays.
    collisionDetector: pointerIntersection,
    collisionPriority: CollisionPriority.Highest, // a tray wins over the column behind it
  })
  return (
    <div
      ref={ref}
      data-tray={stage}
      className={`grid h-24 place-items-center font-bold text-ink transition-transform ${PAPER[stage]} ${isDropTarget ? '-translate-y-2 ring-4 ring-copper' : ''}`}
    >
      {STAGE_NAMES[stage]}
    </div>
  )
}

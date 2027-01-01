import { useEffect, useRef } from 'react'
import { pointerIntersection } from '@dnd-kit/collision'
import { useDroppable } from '@dnd-kit/react'
import { useToday } from '../hooks/useToday'
import { chefName, isFiltering, ordersIn } from '../store/selectors'
import { STAGE_NAMES, type Stage } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'
import { OrderCard } from './OrderCard'

const EMPTY: Record<Stage, string> = {
  todo: 'No orders waiting. Add one with New order.',
  progress: 'Nothing cooking. Press Start on an order, or drag it here.',
  served: 'Nothing served yet. Finished orders land here.',
}

/** One stage of the board. Its heading also sends the 3D camera to its station. */
export function KanbanColumn({ stage }: { stage: Stage }) {
  const today = useToday()
  const kitchen = useOrderStore((state) => state.kitchen)
  const filters = useOrderStore((state) => state.filters)
  const { focus, picked, setFocus } = useViewStore()
  const headingRef = useRef<HTMLButtonElement>(null)
  const { ref, isDropTarget } = useDroppable({ id: stage, data: { stage }, collisionDetector: pointerIntersection })
  const orders = ordersIn(kitchen, stage, filters)
  const isFocus = focus === stage

  // A tap on this station in the kitchen brings the keyboard here too.
  useEffect(() => {
    if (picked > 0 && useViewStore.getState().focus === stage) headingRef.current?.focus({ preventScroll: true })
  }, [picked, stage])

  return (
    <section
      ref={ref}
      data-stage={stage}
      aria-label={`${STAGE_NAMES[stage]}, ${orders.length} orders`}
      className={`relative min-h-full p-3 transition-colors duration-300 ${isDropTarget ? 'bg-bottle-light' : isFocus ? 'bg-bottle-light/55' : ''}`}
    >
      {isFocus && picked > 0 && <span key={picked} aria-hidden className="pointer-events-none absolute inset-1 animate-light-up" />}
      <h2 className="mb-3">
        <button
          ref={headingRef}
          aria-pressed={isFocus}
          title={`Look at the ${STAGE_NAMES[stage]} station`}
          onClick={() => setFocus(isFocus ? 'overview' : stage)}
          className={`flex min-h-11 w-full items-center justify-between border-b-4 text-xl font-bold transition-colors ${isFocus ? 'border-copper' : 'border-steel/40 hover:border-steel'}`}
        >
          {STAGE_NAMES[stage]}
          <span className="tabular-nums">{orders.length}</span>
        </button>
      </h2>
      {orders.length === 0 && <p className="max-w-72 text-steel">{isFiltering(filters) ? 'No order here matches the filter.' : EMPTY[stage]}</p>}
      <ul className="grid gap-4">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} chef={chefName(kitchen, order)} stage={stage} today={today} />
        ))}
      </ul>
    </section>
  )
}

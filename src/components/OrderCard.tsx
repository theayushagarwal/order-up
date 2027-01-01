import { memo, useState } from 'react'
import { useDraggable } from '@dnd-kit/react'
import { dueLabel } from '../store/dates'
import { nextStage } from '../store/orderChanges'
import { isOverdue } from '../store/selectors'
import { STAGES, STAGE_NAMES, type Order, type Stage } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'
import { PriorityBadge } from './PriorityBadge'
import { WeatherLine } from './WeatherLine'

type FaceProps = { order: Order; chef: string; stage: Stage; today: string }

// The pad has three copies. The colour on top tells the stage.
export const PAPER: Record<Stage, string> = { todo: 'bg-paper', progress: 'bg-paper-yellow', served: 'bg-paper-pink' }
const ADVANCE: Record<Stage, string> = { todo: 'Start', progress: 'Serve', served: '' }

/** One order in a column. It can be dragged, or moved on with its button. */
export const OrderCard = memo(function OrderCard({ order, chef, stage, today }: FaceProps) {
  const { ref, isDragging } = useDraggable({ id: order.id, data: { title: order.title } })
  const [tornFrom, setTornFrom] = useState(() => copyToTear(order.id, stage))

  return (
    <li
      ref={ref}
      className={`relative cursor-grab touch-manipulation perspective-midrange select-none ${isDragging ? 'opacity-35' : ''}`}
      aria-roledescription={`order in ${STAGE_NAMES[stage]}, draggable`}
    >
      <div className={tornFrom ? 'origin-top animate-hang' : 'origin-top'}>
        <TicketFace order={order} chef={chef} stage={stage} today={today} live />
      </div>
      {tornFrom && (
        <div className={`sheet absolute inset-0 origin-top animate-tear ${PAPER[tornFrom]}`} aria-hidden onAnimationEnd={() => setTornFrom(null)} />
      )}
    </li>
  )
})

/** An order that just moved on still has to lose its old copy. */
function copyToTear(id: string, stage: Stage): Stage | null {
  const event = useOrderStore.getState().lastEvent
  const justMoved = event?.order.id === id && event.type !== 'new'
  return justMoved ? (STAGES[STAGES.indexOf(stage) - 1] ?? null) : null
}

/** What is printed and written on a ticket. `live` adds the buttons and the weather. */
export function TicketFace({ order, chef, stage, today, live = false }: FaceProps & { live?: boolean }) {
  const moveOrder = useOrderStore((state) => state.moveOrder)
  const openForm = useViewStore((state) => state.openForm)
  const overdue = isOverdue(order, stage, today)
  const to = nextStage(stage)

  return (
    <article data-paper className={`sheet px-4 pt-2 pb-3 text-ink transition-colors ${PAPER[stage]}`}>
      <p className="-mx-4 mb-1.5 flex items-center gap-3 border-b-[1.5px] border-dashed border-ink/50 px-4 pt-1 pb-1.5">
        <span className="font-bold whitespace-nowrap text-stamp">No. {String(order.no).padStart(4, '0')}</span>
        {live && (
          <button className="relative text-sm underline after:absolute after:-inset-3" aria-label={`Edit: ${order.title}`} onClick={() => openForm(order.id)}>
            Edit
          </button>
        )}
        <time dateTime={order.deadline} className="ml-auto whitespace-nowrap">
          {dueLabel(order.deadline, today)}
        </time>
      </p>
      <h3 className="ruled font-pen text-xl wrap-anywhere">{order.title}</h3>
      {live && order.place && stage !== 'served' && !overdue && <WeatherLine place={order.place} day={order.deadline} today={today} />}
      <div className="mt-2.5 flex min-h-11 flex-wrap items-center gap-2.5">
        <span className="font-semibold">{chef}</span>
        <PriorityBadge priority={order.priority} />
        {overdue && <strong className="-rotate-4 border-2 border-stamp px-1.5 leading-tight font-extrabold text-stamp">Overdue</strong>}
        {live && to && (
          <button
            className="ml-auto min-h-11 border-2 border-ink px-4 font-bold transition hover:bg-ink hover:text-paper active:translate-y-0.5"
            aria-label={`${ADVANCE[stage]}: ${order.title}`}
            onClick={() => moveOrder(order.id, to)}
          >
            {ADVANCE[stage]}
          </button>
        )}
      </div>
    </article>
  )
}

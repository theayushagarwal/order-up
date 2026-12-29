import { dueLabel } from '../kitchen/dates'
import { nextStage } from '../kitchen/kitchenReducer'
import { PRIORITY_NAMES, type Order, type Stage } from '../kitchen/types'

type Props = {
  order: Order
  chefName: string
  stage: Stage
  today: string
  onAdvance?: () => void
}

const ADVANCE_TEXT: Record<Stage, string> = { todo: 'Start', progress: 'Serve', served: '' }

/** What is printed and written on one copy of the ticket. It knows nothing about 3D. */
export function TicketFace({ order, chefName, stage, today, onAdvance }: Props) {
  return (
    <div className="face">
      <p className="face__stub">
        <span className="face__no">No. {String(order.no).padStart(4, '0')}</span>
        <time dateTime={order.deadline}>{dueLabel(order.deadline, today)}</time>
      </p>
      <h3 className="face__title">{order.title}</h3>
      <p className="face__foot">
        <span className="face__chef">{chefName}</span>
        <span className={`face__priority face__priority--${order.priority}`}>
          {PRIORITY_NAMES[order.priority]}
        </span>
        {nextStage(stage) && (
          <button className="button" onClick={onAdvance} aria-label={`${ADVANCE_TEXT[stage]}: ${order.title}`}>
            {ADVANCE_TEXT[stage]}
          </button>
        )}
      </p>
    </div>
  )
}

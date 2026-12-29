import { dueLabel } from '../kitchen/dates'
import { nextStage } from '../kitchen/kitchenReducer'
import { WeatherLine } from '../weather/WeatherLine'
import { PRIORITY_NAMES, type Order, type Stage } from '../kitchen/types'

type Props = {
  order: Order
  chefName: string
  stage: Stage
  today: string
  onAdvance?: () => void
  onEdit?: () => void
}

const ADVANCE_TEXT: Record<Stage, string> = { todo: 'Start', progress: 'Serve', served: '' }

/** What is printed and written on one copy of the ticket. It knows nothing about 3D. */
export function TicketFace({ order, chefName, stage, today, onAdvance, onEdit }: Props) {
  const overdue = stage !== 'served' && order.deadline < today
  return (
    <div className="face">
      <p className="face__stub">
        <span className="face__no">No. {String(order.no).padStart(4, '0')}</span>
        <button className="face__edit" onClick={onEdit} aria-label={`Edit: ${order.title}`}>
          Edit
        </button>
        <time dateTime={order.deadline}>{dueLabel(order.deadline, today)}</time>
      </p>
      <h3 className="face__title">{order.title}</h3>
      {overdue && <strong className="face__stamp">Overdue</strong>}
      {order.place && stage !== 'served' && !overdue && (
        <WeatherLine place={order.place} day={order.deadline} today={today} />
      )}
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

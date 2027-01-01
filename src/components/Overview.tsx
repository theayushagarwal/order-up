import { useToday } from '../hooks/useToday'
import { dueLabel } from '../store/dates'
import { chefName, isOverdue, upNext } from '../store/selectors'
import { STAGE_NAMES } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'
import { ExamplesNote } from './ExamplesNote'
import { FilterBar } from './FilterBar'
import { KitchenSummary } from './KitchenSummary'

/** The phone's first tab: how the kitchen is doing, and what is due next. */
export function Overview() {
  const today = useToday()
  const kitchen = useOrderStore((state) => state.kitchen)
  const filters = useOrderStore((state) => state.filters)
  const setFocus = useViewStore((state) => state.setFocus)
  const openForm = useViewStore((state) => state.openForm)
  const next = upNext(kitchen, filters)

  return (
    <div className="grid gap-6">
      <KitchenSummary />
      <button className="min-h-11 justify-self-start border-2 border-copper px-4 font-bold" onClick={() => openForm('chat')}>
        Paste a group chat
      </button>
      <section aria-labelledby="next-title">
        <h2 id="next-title" className="mb-2 text-xl font-bold">
          Due next
        </h2>
        <FilterBar />
        {next.length === 0 && <p className="mt-3 text-steel">No open orders match.</p>}
        <ul className="mt-2">
          {next.map(({ order, stage }) => (
            <li key={order.id} className="border-b border-bottle-light">
              <button className="flex min-h-14 w-full items-center gap-3 py-2 text-left" onClick={() => setFocus(stage)}>
                <span className="min-w-0 grow">
                  <span className="block truncate font-semibold">{order.title}</span>
                  <span className="text-sm text-steel">
                    {chefName(kitchen, order)}, {STAGE_NAMES[stage]}
                  </span>
                </span>
                <span className={isOverdue(order, stage, today) ? 'bg-paper px-2 font-bold text-stamp' : 'text-steel'}>
                  {isOverdue(order, stage, today) ? 'Overdue' : dueLabel(order.deadline, today)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <ExamplesNote />
    </div>
  )
}

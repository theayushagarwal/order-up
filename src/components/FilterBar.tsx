import { isFiltering } from '../store/selectors'
import { NO_FILTERS, PRIORITIES, PRIORITY_NAMES, type Priority } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'

const FIELD = 'min-h-11 min-w-0 flex-1 bg-bottle-deep px-3 text-paper'

/** Search by title, or show one chef or one priority. */
export function FilterBar() {
  const chefs = useOrderStore((state) => state.kitchen.chefs)
  const filters = useOrderStore((state) => state.filters)
  const setFilters = useOrderStore((state) => state.setFilters)

  return (
    <search className="flex flex-wrap items-center gap-2" aria-label="Filter orders">
      <input
        type="search"
        className={`${FIELD} basis-full placeholder:text-steel md:basis-40`}
        placeholder="Search orders"
        aria-label="Search orders"
        value={filters.text}
        onChange={(e) => setFilters({ text: e.target.value })}
      />
      <select className={FIELD} aria-label="Chef" value={filters.chefId} onChange={(e) => setFilters({ chefId: e.target.value })}>
        <option value="">Every chef</option>
        {chefs.map((chef) => (
          <option key={chef.id} value={chef.id}>
            {chef.name}
          </option>
        ))}
      </select>
      <select
        className={FIELD}
        aria-label="Priority"
        value={filters.priority}
        onChange={(e) => setFilters({ priority: e.target.value as Priority | '' })}
      >
        <option value="">Any priority</option>
        {PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {PRIORITY_NAMES[priority]}
          </option>
        ))}
      </select>
      {isFiltering(filters) && (
        <button className="min-h-11 px-2 font-semibold underline" onClick={() => setFilters(NO_FILTERS)}>
          Show all
        </button>
      )}
    </search>
  )
}

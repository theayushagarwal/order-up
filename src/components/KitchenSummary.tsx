import { summary } from '../store/selectors'
import { useOrderStore } from '../store/useOrderStore'

/** How busy the kitchen is: total, pending and served, and what each chef has left. */
export function KitchenSummary({ compact = false }: { compact?: boolean }) {
  const kitchen = useOrderStore((state) => state.kitchen)
  const { total, pending, served, perChef } = summary(kitchen)

  if (compact) {
    return (
      <p className="text-lg">
        <strong>{pending}</strong> pending, <strong>{served}</strong> served, {total} in all
      </p>
    )
  }
  return (
    <section aria-labelledby="summary-title">
      <h2 id="summary-title" className="text-xl font-bold">
        {pending === 0 ? 'Nothing left to cook' : `${pending} of ${total} still to serve`}
      </h2>
      <progress className="mt-2 h-2 w-full accent-copper" max={Math.max(total, 1)} value={served} aria-label={`${served} of ${total} orders served`} />
      <table className="mt-3 w-full text-left">
        <thead className="text-sm text-steel">
          <tr>
            <th className="font-medium">Chef</th>
            <th className="text-right font-medium">Pending</th>
            <th className="text-right font-medium">Served</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {perChef.map(({ chef, pending: open, served: done }) => (
            <tr key={chef.id} className="border-t border-bottle-light">
              <th className="py-1.5 font-semibold">{chef.name}</th>
              <td className="text-right">{open}</td>
              <td className="text-right">{done}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

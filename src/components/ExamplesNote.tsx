import { isExample } from '../store/demoKitchen'
import { useOrderStore } from '../store/useOrderStore'

/** Shown until the example orders are gone, so nobody takes them for real ones. */
export function ExamplesNote() {
  const hasExamples = useOrderStore((state) => Object.keys(state.kitchen.orders).some(isExample))
  const clearExamples = useOrderStore((state) => state.clearExamples)
  if (!hasExamples) return null
  return (
    <p className="text-steel">
      These orders are examples.{' '}
      <button className="min-h-11 font-semibold text-paper underline" onClick={clearExamples}>
        Clear them
      </button>
    </p>
  )
}

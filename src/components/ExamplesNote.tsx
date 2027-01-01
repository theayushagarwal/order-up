import { isExample } from '../store/demoKitchen'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'

/** Shown until the example orders are gone, so nobody takes them for real ones. */
export function ExamplesNote() {
  const hasExamples = useOrderStore((state) => Object.keys(state.kitchen.orders).some(isExample))
  const clearExamples = useOrderStore((state) => state.clearExamples)
  const clear = () => {
    clearExamples()
    useViewStore.setState({ toasts: [] }) // an old Undo would bring an example back without its chef
  }
  if (!hasExamples) return null
  return (
    <p className="text-steel">
      These orders are examples.{' '}
      <button className="min-h-11 font-semibold text-paper underline" onClick={clear}>
        Clear them
      </button>
    </p>
  )
}

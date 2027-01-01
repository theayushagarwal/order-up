import { useIsPhone } from '../hooks/useMedia'
import { useViewStore } from '../store/useViewStore'
import { KitchenSummary } from './KitchenSummary'
import { QualityToggle } from './QualityToggle'

/** Lies over the top of the kitchen. Taps between its parts reach the 3D below. */
export function AppHeader() {
  const isPhone = useIsPhone()
  const openForm = useViewStore((state) => state.openForm)

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 bg-linear-to-b from-bottle-deep/85 to-transparent px-4 pt-3 pb-10 *:pointer-events-auto md:px-8 md:pt-5">
      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1">
        <h1 className="whitespace-nowrap text-2xl leading-none font-extrabold tracking-tight md:text-4xl">Order Up</h1>
        {!isPhone && <KitchenSummary compact />}
      </div>
      <div className="flex items-center gap-3">
        <QualityToggle />
        {!isPhone && (
          <button onClick={() => openForm('chat')} className="min-h-11 px-2 font-semibold underline">
            Paste chat
          </button>
        )}
        {!isPhone && (
          <button
            onClick={() => openForm('new')}
            className="min-h-11 bg-copper px-5 font-bold text-bottle-deep transition hover:brightness-110 active:translate-y-0.5"
          >
            New order
          </button>
        )}
      </div>
    </header>
  )
}

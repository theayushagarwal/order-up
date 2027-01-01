import { STAGES, STAGE_NAMES, type Stage } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'

// Simple drawings of the three stations: a board with a knife, a pan, a bell.
const DRAWING: Record<Stage, string> = {
  todo: 'M4 30h40v5H4zM10 26l20-9 3 4-18 8zM33 19l9-5 2 3-8 5z',
  progress: 'M6 20h30l-3 13H9zM36 22l10-5 1 3-11 6zM14 15q-3-4 0-7M21 15q-3-4 0-7M28 15q-3-4 0-7',
  served: 'M6 31h36v4H6zM9 29a15 15 0 0130 0zM22 11h4v4h-4z',
}

/** What stands in for the 3D kitchen. The stations still lead to their columns. */
export function KitchenFallback({ reason, onRetry }: { reason: string; onRetry?: () => void }) {
  const columns = useOrderStore((state) => state.kitchen.columns)
  const pickStation = useViewStore((state) => state.pickStation)

  return (
    <div className="tiles flex size-full flex-col justify-end gap-3 px-4 pt-20 pb-4 md:px-8">
      <div className="grid min-h-0 grow grid-cols-3 gap-2 md:gap-4">
        {STAGES.map((stage) => (
          <button
            key={stage}
            onClick={() => pickStation(stage)}
            className="flex min-h-0 flex-col items-center justify-center border-t-8 border-steel bg-bottle-light/70 p-2 font-bold hover:bg-bottle-light"
          >
            <svg viewBox="0 0 50 40" className="min-h-0 w-20 shrink fill-copper stroke-copper stroke-1" aria-hidden>
              <path d={DRAWING[stage]} />
            </svg>
            {STAGE_NAMES[stage]}, {columns[stage].length}
          </button>
        ))}
      </div>
      <p className="text-steel">
        {reason} The board works as usual.{' '}
        {onRetry && (
          <button className="min-h-11 font-semibold text-paper underline" onClick={onRetry}>
            Try 3D again
          </button>
        )}
      </p>
    </div>
  )
}

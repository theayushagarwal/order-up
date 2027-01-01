import { useEffect } from 'react'
import { STAGE_NAMES, type Stage } from '../store/types'
import { useOrderStore, type OrderEvent } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'

// `stays` is how many milliseconds the camera needs to see the staff act it out.
const NEWS: Record<OrderEvent['type'], { stage: Stage; stays: number; text: (title: string) => string }> = {
  new: { stage: 'todo', stays: 3600, text: (title) => `"${title}" is on the rail.` },
  start: { stage: 'progress', stays: 3200, text: (title) => `"${title}" is on the stove.` },
  serve: { stage: 'served', stays: 5400, text: (title) => `"${title}" is served.` },
}

/** After an order is added, started or served: a toast, and the camera looks there. */
export function useOrderNews(isPhone: boolean) {
  const event = useOrderStore((state) => state.lastEvent)

  useEffect(() => {
    if (!event) return
    const { stage, stays, text } = NEWS[event.type]
    const { showToast, setGlance, setFocus, focus } = useViewStore.getState()
    // A phone stays on its tab, so the toast offers the way to the order.
    const show = { label: `Show ${STAGE_NAMES[stage]}`, run: () => setFocus(stage) }
    showToast(text(event.order.title), isPhone && focus !== stage ? show : undefined)

    setGlance(stage)
    const timer = setTimeout(() => setGlance(null), stays)
    return () => clearTimeout(timer)
    // Only a new event should start this, not a change of screen size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event])
}

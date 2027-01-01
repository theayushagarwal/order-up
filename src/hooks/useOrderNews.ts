import { useEffect } from 'react'
import { STAGE_NAMES, type Stage } from '../store/types'
import { useOrderStore, type OrderEvent } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'

const GLANCE = 3200 // milliseconds the camera stays with what just happened

const NEWS: Record<OrderEvent['type'], { stage: Stage; text: (title: string) => string }> = {
  new: { stage: 'todo', text: (title) => `"${title}" is on the rail.` },
  start: { stage: 'progress', text: (title) => `"${title}" is on the stove.` },
  serve: { stage: 'served', text: (title) => `"${title}" is served.` },
}

/** After an order is added, started or served: a toast, and the camera looks there. */
export function useOrderNews(isPhone: boolean) {
  const event = useOrderStore((state) => state.lastEvent)

  useEffect(() => {
    if (!event) return
    const { stage, text } = NEWS[event.type]
    const { showToast, setGlance, setFocus, focus } = useViewStore.getState()
    // A phone stays on its tab, so the toast offers the way to the order.
    const show = { label: `Show ${STAGE_NAMES[stage]}`, run: () => setFocus(stage) }
    showToast(text(event.order.title), isPhone && focus !== stage ? show : undefined)

    setGlance(stage)
    const timer = setTimeout(() => setGlance(null), GLANCE)
    return () => clearTimeout(timer)
    // Only a new event should start this, not a change of screen size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event])
}

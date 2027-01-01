import { useEffect, useRef } from 'react'
import { useOrderStore, type OrderEvent } from '../store/useOrderStore'

/** Runs `act` each time an order is added, started or served. */
export function useKitchenEvent(type: OrderEvent['type'], act: () => void) {
  const latest = useRef(act)
  useEffect(() => {
    latest.current = act
  })
  useEffect(
    () =>
      useOrderStore.subscribe((now, before) => {
        if (now.lastEvent && now.lastEvent !== before.lastEvent && now.lastEvent.type === type) latest.current()
      }),
    [type],
  )
}

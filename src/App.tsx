import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { Board } from './board/Board'
import { OrderForm } from './form/OrderForm'
import { toDateText } from './kitchen/dates'
import { demoKitchen, isExample } from './kitchen/demoKitchen'
import { kitchenReducer } from './kitchen/kitchenReducer'
import type { Stage } from './kitchen/types'
import { loadKitchen, saveKitchen } from './kitchen/storage'
import { Filters } from './yours/Filters'
import { Summary } from './yours/Summary'
import { SpeedReadout } from './dev/SpeedReadout'

export function App() {
  const today = toDateText(new Date())
  const [kitchen, dispatch] = useReducer(
    kitchenReducer,
    null,
    () => loadKitchen() ?? demoKitchen(today),
  )
  const [saved, setSaved] = useState(true)
  const formRef = useRef<HTMLDialogElement>(null)

  // The same function every time, so tickets that didn't change are not drawn again.
  const move = useCallback((id: string, to: Stage) => dispatch({ type: 'move', id, to }), [])

  // Save after every change, so a refresh never loses an order.
  useEffect(() => setSaved(saveKitchen(kitchen)), [kitchen])

  return (
    <>
      <header className="top">
        <h1>Order Up</h1>
        <Summary kitchen={kitchen} />
        <button className="button button--main" onClick={() => formRef.current?.showModal()}>
          New order
        </button>
        <Filters kitchen={kitchen} />
      </header>

      {!saved && (
        <p className="notice notice--problem" role="status">
          This browser isn't letting Order Up save. Your orders will be gone after a refresh.
        </p>
      )}

      {Object.keys(kitchen.orders).some(isExample) && (
        <p className="notice">
          These orders are examples.{' '}
          <button className="link" onClick={() => dispatch({ type: 'clear-examples' })}>
            Clear them
          </button>
        </p>
      )}

      <Board kitchen={kitchen} today={today} onMove={move} />

      <OrderForm
        ref={formRef}
        chefs={kitchen.chefs}
        today={today}
        nextNo={kitchen.nextNo}
        onAdd={(draft) => dispatch({ type: 'add', draft, id: crypto.randomUUID() })}
      />

      {import.meta.env.VITE_SPEED && <SpeedReadout />}
    </>
  )
}

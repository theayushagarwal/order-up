import { useCallback, useEffect, useReducer, useState } from 'react'
import { Board } from './board/Board'
import { OrderForm } from './form/OrderForm'
import { UndoNote } from './form/UndoNote'
import { EMPTY_DRAFT, type OrderDraft } from './kitchen/checkOrder'
import { toDateText } from './kitchen/dates'
import { demoKitchen, isExample } from './kitchen/demoKitchen'
import { kitchenReducer, stageOf, type DeletedOrder } from './kitchen/kitchenReducer'
import type { Stage } from './kitchen/types'
import { loadKitchen, saveKitchen } from './kitchen/storage'
import { Filters } from './yours/Filters'
import { Summary } from './yours/Summary'
import { KitchenCanvas } from './scene/KitchenCanvas'
import { useView } from './scene/useView'
import { SpeedReadout } from './dev/SpeedReadout'

export function App() {
  const today = toDateText(new Date())
  const [kitchen, dispatch] = useReducer(
    kitchenReducer,
    null,
    () => loadKitchen() ?? demoKitchen(today),
  )
  const [saved, setSaved] = useState(true)
  const [form, setForm] = useState<string | null>(null) // 'new', or the id being edited
  const [deleted, setDeleted] = useState<DeletedOrder | null>(null)

  const { in3D, canSwitch, setIn3D, giveUp3D } = useView()

  // The same function every time, so tickets that didn't change are not drawn again.
  const move = useCallback((id: string, to: Stage) => dispatch({ type: 'move', id, to }), [])

  // Save after every change, so a refresh never loses an order.
  useEffect(() => setSaved(saveKitchen(kitchen)), [kitchen])

  const deleteOrder = (id: string) => {
    const stage = stageOf(kitchen, id)
    if (!stage) return
    setDeleted({ order: kitchen.orders[id], stage, position: kitchen.columns[stage].indexOf(id) })
    dispatch({ type: 'delete', id })
  }

  const draftOf = (id: string): OrderDraft => {
    const { title, chefId, deadline, priority, place } = kitchen.orders[id]
    const chefName = kitchen.chefs.find((chef) => chef.id === chefId)?.name ?? ''
    return { title, chefName, deadline, priority, outdoors: !!place, place }
  }

  return (
    <div className={in3D ? 'in-3d' : undefined}>
      {in3D && <KitchenCanvas kitchen={kitchen} onFail={giveUp3D} />}

      <div className="entrance">
        {in3D && <div className="entrance__window" data-window />}
        <div className="entrance__desk">
          <header className="top">
            <h1>Order Up</h1>
            <Summary kitchen={kitchen} />
            <button className="button button--main" onClick={() => setForm('new')}>
              New order
            </button>
            <Filters kitchen={kitchen} />
          </header>

          {in3D && <p className="entrance__cue">Scroll to walk through the kitchen. Tap anyone in it to say hello.</p>}

          {!saved && (
            <p className="notice notice--problem" role="status">
              This browser isn't letting Order Up save. Your orders will be gone after a refresh.
            </p>
          )}

          {Object.keys(kitchen.orders).some(isExample) && (
            <p className="notice">
              These orders are examples.{' '}
              <button
                className="link"
                onClick={() => {
                  setDeleted(null)
                  dispatch({ type: 'clear-examples' })
                }}
              >
                Clear them
              </button>
            </p>
          )}

          {canSwitch && (
            <p className="notice">
              <button className="link" onClick={() => setIn3D(!in3D)}>
                {in3D ? 'Show the plain board' : 'Show the 3D kitchen'}
              </button>
            </p>
          )}
        </div>
      </div>

      <Board kitchen={kitchen} today={today} in3D={in3D} onMove={move} onEdit={setForm} />

      {form && (form === 'new' || kitchen.orders[form]) && (
        <OrderForm
          key={form}
          isNew={form === 'new'}
          start={form === 'new' ? EMPTY_DRAFT : draftOf(form)}
          no={form === 'new' ? kitchen.nextNo : kitchen.orders[form].no}
          chefs={kitchen.chefs}
          today={today}
          onSave={(draft) =>
            dispatch(
              form === 'new'
                ? { type: 'add', draft, id: crypto.randomUUID() }
                : { type: 'edit', draft, id: form },
            )
          }
          onDelete={() => deleteOrder(form)}
          onClose={() => setForm(null)}
        />
      )}

      {deleted && (
        <UndoNote
          key={deleted.order.id}
          title={deleted.order.title}
          onUndo={() => dispatch({ type: 'restore', deleted })}
          onGone={() => setDeleted(null)}
        />
      )}

      {import.meta.env.VITE_SPEED && <SpeedReadout />}
    </div>
  )
}

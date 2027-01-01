import { create } from 'zustand'
import type { OrderDraft } from './checkOrder'
import { toDateText } from './dates'
import { demoKitchen } from './demoKitchen'
import { changeKitchen, stageOf, type DeletedOrder, type KitchenChange } from './orderChanges'
import { loadKitchen, saveKitchen } from './storage'
import { NO_FILTERS, type Filters, type Kitchen, type Order, type Stage } from './types'

/** Something the kitchen staff act out. `count` makes two equal events differ. */
export type OrderEvent = { type: 'new' | 'start' | 'serve'; order: Order; count: number }

type OrderStore = {
  kitchen: Kitchen
  filters: Filters
  saved: boolean // false when the browser refuses to store anything
  lastEvent: OrderEvent | null
  createOrder: (draft: OrderDraft) => void
  editOrder: (id: string, draft: OrderDraft) => void
  moveOrder: (id: string, to: Stage) => void
  deleteOrder: (id: string) => DeletedOrder | null
  restoreOrder: (deleted: DeletedOrder) => void
  clearExamples: () => void
  setFilters: (part: Partial<Filters>) => void
}

const EVENT_FOR: Record<Stage, OrderEvent['type'] | null> = { todo: null, progress: 'start', served: 'serve' }

export const useOrderStore = create<OrderStore>((set, get) => {
  /** Every change takes this one road: work out the new kitchen, save it, show it. */
  const apply = (change: KitchenChange) => {
    const kitchen = changeKitchen(get().kitchen, change)
    if (kitchen !== get().kitchen) set({ kitchen, saved: saveKitchen(kitchen) })
  }
  const announce = (type: OrderEvent['type'], id: string) =>
    set({ lastEvent: { type, order: get().kitchen.orders[id], count: (get().lastEvent?.count ?? 0) + 1 } })

  return {
    kitchen: loadKitchen() ?? demoKitchen(toDateText(new Date())),
    filters: NO_FILTERS,
    saved: true,
    lastEvent: null,

    createOrder: (draft) => {
      const id = crypto.randomUUID()
      apply({ type: 'add', draft, id })
      announce('new', id)
    },
    editOrder: (id, draft) => apply({ type: 'edit', id, draft }),
    moveOrder: (id, to) => {
      const before = get().kitchen
      apply({ type: 'move', id, to })
      const event = EVENT_FOR[to]
      if (event && get().kitchen !== before) announce(event, id)
    },
    deleteOrder: (id) => {
      const { kitchen } = get()
      const stage = stageOf(kitchen, id)
      if (!stage) return null
      const deleted = { order: kitchen.orders[id], stage, position: kitchen.columns[stage].indexOf(id) }
      apply({ type: 'delete', id })
      return deleted
    },
    restoreOrder: (deleted) => apply({ type: 'restore', deleted }),
    clearExamples: () => apply({ type: 'clear-examples' }),
    setFilters: (part) => set({ filters: { ...get().filters, ...part } }),
  }
})

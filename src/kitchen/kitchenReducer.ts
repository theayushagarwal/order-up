import type { OrderDraft } from './checkOrder'
import { isExample } from './demoKitchen'
import { STAGES, type Chef, type Kitchen, type Order, type Stage } from './types'

export type KitchenAction =
  | { type: 'add'; draft: OrderDraft; id: string }
  | { type: 'edit'; draft: OrderDraft; id: string }
  | { type: 'move'; id: string; to: Stage }
  | { type: 'delete'; id: string }
  | { type: 'restore'; deleted: DeletedOrder }
  | { type: 'clear-examples' }

/** Everything needed to put a deleted order back exactly where it was. */
export type DeletedOrder = { order: Order; stage: Stage; position: number }

export function stageOf(kitchen: Kitchen, id: string): Stage | undefined {
  return STAGES.find((stage) => kitchen.columns[stage].includes(id))
}

export function nextStage(stage: Stage): Stage | undefined {
  return STAGES[STAGES.indexOf(stage) + 1]
}

/** Finds a chef by name, whatever the capitals, or makes a new one. */
function chefFor(kitchen: Kitchen, typedName: string, id: string): { chef: Chef; chefs: Chef[] } {
  const name = typedName.trim()
  const known = kitchen.chefs.find((c) => c.name.toLowerCase() === name.toLowerCase())
  if (known) return { chef: known, chefs: kitchen.chefs }
  const chef = { id: `chef-${id}-${kitchen.chefs.length}`, name }
  return { chef, chefs: [...kitchen.chefs, chef] }
}

function orderFrom(draft: OrderDraft, id: string, no: number, chefId: string): Order {
  return {
    id,
    no,
    title: draft.title.trim(),
    chefId,
    deadline: draft.deadline,
    priority: draft.priority,
    ...(draft.outdoors && draft.place ? { place: draft.place } : {}),
  }
}

/** Every change to the kitchen goes through here, and it never edits the old one. */
export function kitchenReducer(kitchen: Kitchen, action: KitchenAction): Kitchen {
  switch (action.type) {
    case 'add': {
      const { draft, id } = action
      const { chef, chefs } = chefFor(kitchen, draft.chefName, id)
      return {
        orders: { ...kitchen.orders, [id]: orderFrom(draft, id, kitchen.nextNo, chef.id) },
        chefs,
        columns: { ...kitchen.columns, todo: [id, ...kitchen.columns.todo] },
        nextNo: kitchen.nextNo + 1,
      }
    }

    case 'edit': {
      const { draft, id } = action
      const old = kitchen.orders[id]
      if (!old) return kitchen
      const { chef, chefs } = chefFor(kitchen, draft.chefName, id)
      return {
        ...kitchen,
        orders: { ...kitchen.orders, [id]: orderFrom(draft, id, old.no, chef.id) },
        chefs,
      }
    }

    case 'delete': {
      const stage = stageOf(kitchen, action.id)
      if (!stage) return kitchen
      const { [action.id]: _gone, ...orders } = kitchen.orders
      return {
        ...kitchen,
        orders,
        columns: {
          ...kitchen.columns,
          [stage]: kitchen.columns[stage].filter((id) => id !== action.id),
        },
      }
    }

    case 'restore': {
      const { order, stage, position } = action.deleted
      if (kitchen.orders[order.id]) return kitchen
      return {
        ...kitchen,
        orders: { ...kitchen.orders, [order.id]: order },
        columns: { ...kitchen.columns, [stage]: kitchen.columns[stage].toSpliced(position, 0, order.id) },
      }
    }

    case 'move': {
      const from = stageOf(kitchen, action.id)
      if (!from || from === action.to) return kitchen
      return {
        ...kitchen,
        columns: {
          ...kitchen.columns,
          [from]: kitchen.columns[from].filter((id) => id !== action.id),
          [action.to]: [action.id, ...kitchen.columns[action.to]],
        },
      }
    }

    case 'clear-examples': {
      const orders = Object.fromEntries(
        Object.entries(kitchen.orders).filter(([id]) => !isExample(id)),
      )
      const keep = (ids: string[]) => ids.filter((id) => orders[id])
      const { todo, progress, served } = kitchen.columns
      const busy = new Set(Object.values(orders).map((order) => order.chefId))
      return {
        ...kitchen,
        orders,
        chefs: kitchen.chefs.filter((chef) => busy.has(chef.id)),
        columns: { todo: keep(todo), progress: keep(progress), served: keep(served) },
      }
    }
  }
}

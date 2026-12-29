import type { OrderDraft } from './checkOrder'
import { isExample } from './demoKitchen'
import { STAGES, type Kitchen, type Stage } from './types'

export type KitchenAction =
  | { type: 'add'; draft: OrderDraft; id: string }
  | { type: 'move'; id: string; to: Stage }
  | { type: 'clear-examples' }

export function stageOf(kitchen: Kitchen, id: string): Stage | undefined {
  return STAGES.find((stage) => kitchen.columns[stage].includes(id))
}

export function nextStage(stage: Stage): Stage | undefined {
  return STAGES[STAGES.indexOf(stage) + 1]
}

/** Every change to the kitchen goes through here, and it never edits the old one. */
export function kitchenReducer(kitchen: Kitchen, action: KitchenAction): Kitchen {
  switch (action.type) {
    case 'add': {
      const { draft, id } = action
      const name = draft.chefName.trim()
      const known = kitchen.chefs.find((c) => c.name.toLowerCase() === name.toLowerCase())
      const chef = known ?? { id: `chef-${id}`, name }
      return {
        orders: {
          ...kitchen.orders,
          [id]: {
            id,
            no: kitchen.nextNo,
            title: draft.title.trim(),
            chefId: chef.id,
            deadline: draft.deadline,
            priority: draft.priority,
          },
        },
        chefs: known ? kitchen.chefs : [...kitchen.chefs, chef],
        columns: { ...kitchen.columns, todo: [id, ...kitchen.columns.todo] },
        nextNo: kitchen.nextNo + 1,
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

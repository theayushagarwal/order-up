import { STAGES, type Filters, type Kitchen, type Order, type Stage } from './types'

// Questions about the kitchen. They are plain functions, so they are easy to test.

export function matches(order: Order, filters: Filters): boolean {
  const text = filters.text.trim().toLowerCase()
  return (
    (!text || order.title.toLowerCase().includes(text)) &&
    (!filters.chefId || order.chefId === filters.chefId) &&
    (!filters.priority || order.priority === filters.priority)
  )
}

export const isFiltering = (filters: Filters) => Object.values(filters).some((value) => value !== '')

export const ordersIn = (kitchen: Kitchen, stage: Stage, filters: Filters): Order[] =>
  kitchen.columns[stage].map((id) => kitchen.orders[id]).filter((order) => matches(order, filters))

export const isOverdue = (order: Order, stage: Stage, today: string) => stage !== 'served' && order.deadline < today

export const chefName = (kitchen: Kitchen, order: Order) =>
  kitchen.chefs.find((chef) => chef.id === order.chefId)?.name ?? ''

/** Orders that still need work, the nearest deadline first. */
export function upNext(kitchen: Kitchen, filters: Filters): { order: Order; stage: Stage }[] {
  return STAGES.filter((stage) => stage !== 'served')
    .flatMap((stage) => ordersIn(kitchen, stage, filters).map((order) => ({ order, stage })))
    .sort((a, b) => a.order.deadline.localeCompare(b.order.deadline))
}

export function summary(kitchen: Kitchen) {
  const { todo, progress, served } = kitchen.columns
  const pending = todo.length + progress.length
  const perChef = kitchen.chefs.map((chef) => {
    const count = (ids: string[]) => ids.filter((id) => kitchen.orders[id].chefId === chef.id).length
    return { chef, pending: count([...todo, ...progress]), served: count(served) }
  })
  return { total: pending + served.length, pending, served: served.length, perChef }
}

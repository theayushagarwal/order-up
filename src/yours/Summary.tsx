import type { Kitchen } from '../kitchen/types'

// AYUSH WRITES THIS ONE.
//
// Show: how many orders there are, how many are pending (To Do + In Progress),
// how many are served, and how many orders each chef has.
//
// Everything needed is in `kitchen`:
//   kitchen.columns.todo.length      -> orders in To Do
//   kitchen.columns.served.length    -> orders served
//   Object.values(kitchen.orders)    -> every order, each with a chefId
//   kitchen.chefs                    -> every chef, with id and name
//
// The space for it is ready: it sits beside the "Order Up" title.
export function Summary(_props: { kitchen: Kitchen }) {
  return null
}

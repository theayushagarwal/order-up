import type { Kitchen } from '../kitchen/types'

// AYUSH WRITES THIS ONE.
//
// Let people show only one chef's orders, or only one priority.
//
// Two steps:
//   1. Here: show the choices, and tell App which one was picked.
//   2. In App.tsx: keep the picked values in useState, and give Board only
//      the orders that match.
//
// The space for it is ready: it sits under the title, across the whole row.
export function Filters(_props: { kitchen: Kitchen }) {
  return null
}

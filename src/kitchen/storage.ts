import { STAGES, type Kitchen } from './types'

const KEY = 'order-up'
const VERSION = 1

// Saved data can be old, edited by hand or cut short, so check it before trusting it.
function looksRight(kitchen: Kitchen): boolean {
  return (
    typeof kitchen?.nextNo === 'number' &&
    Array.isArray(kitchen.chefs) &&
    STAGES.every((stage) => kitchen.columns?.[stage]?.every((id) => kitchen.orders?.[id]))
  )
}

export function loadKitchen(): Kitchen | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved?.version === VERSION && looksRight(saved.kitchen) ? saved.kitchen : null
  } catch {
    return null
  }
}

/** Returns false when the browser refuses, for example in some private windows. */
export function saveKitchen(kitchen: Kitchen): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, kitchen }))
    return true
  } catch {
    return false
  }
}

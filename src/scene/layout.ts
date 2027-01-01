import type { Stage } from '../store/types'

// Sizes in metres, as in a real kitchen. Everything else is placed from these.

/** Where each station stands, from left to right. */
export const STATION_X: Record<Stage, number> = { todo: -3.1, progress: 0, served: 3.1 }
export const STATION_WIDTH = 2.5
export const COUNTER_TOP = 0.94 // the height of every worktop
export const COUNTER_FRONT = 0.42 // the front edge, measured from the middle
export const WALL_Z = -1.75
export const STAFF_Z = -0.72 // the cooks stand behind the counters
export const AISLE_Z = 0.74 // the waiter walks in front of them

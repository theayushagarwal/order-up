// The words the whole app uses. A task is an order, a member is a chef.

export const STAGES = ['todo', 'progress', 'served'] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_NAMES: Record<Stage, string> = {
  todo: 'To Do',
  progress: 'In Progress',
  served: 'Served',
}

export const PRIORITIES = ['rush', 'normal', 'low'] as const
export type Priority = (typeof PRIORITIES)[number]

export const PRIORITY_NAMES: Record<Priority, string> = {
  rush: 'Rush',
  normal: 'Normal',
  low: 'No hurry',
}

export type Chef = { id: string; name: string }

// Where an outdoor order happens. Indoor orders have no place.
export type Place = { name: string; lat: number; lon: number }

export type Order = {
  id: string
  no: number // the serial number printed on the ticket
  title: string
  chefId: string
  deadline: string // "2027-01-09", so dates sort and compare as plain text
  priority: Priority
  place?: Place
}

export type Kitchen = {
  orders: Record<string, Order>
  chefs: Chef[]
  // An order's stage is the column its id sits in. It is stored only here,
  // so the board and the summary can never disagree.
  columns: Record<Stage, string[]>
  nextNo: number
}

// What the board can show: everything at once, or one stage.
export type Focus = 'overview' | Stage
export const FOCUSES: readonly Focus[] = ['overview', ...STAGES]
export const FOCUS_NAMES: Record<Focus, string> = { overview: 'Overview', ...STAGE_NAMES }

export type Filters = { text: string; chefId: string; priority: Priority | '' }
export const NO_FILTERS: Filters = { text: '', chefId: '', priority: '' }

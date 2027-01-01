import type { Place, Priority } from './types'

// What the new order form holds while someone is typing.
export type OrderDraft = {
  title: string
  chefName: string
  deadline: string
  priority: Priority
  outdoors: boolean
  place?: Place
}

export const EMPTY_DRAFT: OrderDraft = {
  title: '',
  chefName: '',
  deadline: '',
  priority: 'normal',
  outdoors: false,
}

export type DraftErrors = Partial<Record<'title' | 'chefName' | 'deadline' | 'place', string>>

/**
 * Returns one message for each field that needs fixing. No keys means it's fine.
 * `oldDeadline` is for editing: an overdue order may keep the day it already has.
 */
export function checkOrder(draft: OrderDraft, today: string, oldDeadline?: string): DraftErrors {
  const errors: DraftErrors = {}
  const title = draft.title.trim()

  if (title === '') errors.title = 'Write what needs to be done.'
  else if (title.length > 80) errors.title = 'Keep it under 80 letters so it fits the ticket.'

  if (draft.chefName.trim() === '') errors.chefName = 'Pick a chef or type a new name.'

  if (draft.deadline === '') errors.deadline = 'Pick a day.'
  else if (draft.deadline < today && draft.deadline !== oldDeadline)
    errors.deadline = 'That day has passed. Pick today or later.'

  if (draft.outdoors && !draft.place) errors.place = 'Search for the place and pick it from the list.'

  return errors
}

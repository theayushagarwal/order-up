import type { Priority } from './types'

// What the new order form holds while someone is typing.
export type OrderDraft = {
  title: string
  chefName: string
  deadline: string
  priority: Priority
}

export type DraftErrors = Partial<Record<'title' | 'chefName' | 'deadline', string>>

/** Returns one message for each field that needs fixing. No keys means it's fine. */
export function checkOrder(draft: OrderDraft, today: string): DraftErrors {
  const errors: DraftErrors = {}
  const title = draft.title.trim()

  if (title === '') errors.title = 'Write what needs to be done.'
  else if (title.length > 80) errors.title = 'Keep it under 80 letters so it fits the ticket.'

  if (draft.chefName.trim() === '') errors.chefName = 'Pick a chef or type a new name.'

  if (draft.deadline === '') errors.deadline = 'Pick a day.'
  else if (draft.deadline < today) errors.deadline = 'That day has passed. Pick today or later.'

  return errors
}

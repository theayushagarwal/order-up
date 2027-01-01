import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useToday } from '../hooks/useToday'
import { checkOrder, EMPTY_DRAFT, type DraftErrors, type OrderDraft } from '../store/checkOrder'
import { chefName } from '../store/selectors'
import { PRIORITIES, PRIORITY_NAMES, type Kitchen } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'
import { Field, INPUT } from './Field'
import { PlacePicker } from './PlacePicker'

function draftOf(kitchen: Kitchen, id: string): OrderDraft {
  const order = kitchen.orders[id]
  if (!order) return EMPTY_DRAFT
  const { title, deadline, priority, place } = order
  return { title, chefName: chefName(kitchen, order), deadline, priority, outdoors: !!place, place }
}

/** The form for a new order and for editing one. `form` is 'new' or an order's id. */
export function OrderModal({ form }: { form: string }) {
  const isNew = form === 'new'
  const today = useToday()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { kitchen, createOrder, editOrder, deleteOrder, restoreOrder } = useOrderStore()
  const { openForm, showToast } = useViewStore()
  const [draft, setDraft] = useState(() => draftOf(kitchen, form))
  const [errors, setErrors] = useState<DraftErrors>({})
  const [oldDeadline] = useState(isNew ? undefined : draft.deadline)
  const close = () => dialogRef.current?.close()

  // showModal keeps the Tab key inside, closes on Escape and gives the focus back.
  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }, [])

  const change = (part: Partial<OrderDraft>) => {
    const next = { ...draft, ...part }
    setDraft(next)
    // Once an error shows, it goes away as soon as the field is right.
    if (Object.keys(errors).length > 0) setErrors(checkOrder(next, today, oldDeadline))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = checkOrder(draft, today, oldDeadline)
    setErrors(found)
    const firstWrong = Object.keys(found)[0]
    if (firstWrong) {
      const field = event.currentTarget.elements.namedItem(firstWrong)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    if (isNew) createOrder(draft)
    else {
      editOrder(form, draft)
      showToast(`Saved "${draft.title.trim()}".`)
    }
    close()
  }

  const remove = () => {
    const deleted = deleteOrder(form)
    if (deleted) showToast(`Deleted "${deleted.order.title}".`, { label: 'Undo', run: () => restoreOrder(deleted) })
    close()
  }

  const number = isNew ? kitchen.nextNo : (kitchen.orders[form]?.no ?? 0)
  const describe = (name: keyof DraftErrors) => ({ id: name, name, 'aria-invalid': !!errors[name], 'aria-describedby': `${name}-error` })

  return (
    <dialog
      ref={dialogRef}
      data-paper
      aria-labelledby="form-title"
      onClose={() => openForm(null)}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(26rem,calc(100vw-1.5rem))] animate-lift-off overflow-y-auto bg-paper px-5 pt-3 pb-5 text-ink shadow-[0_6px_0_-2px_#f9e07f,0_11px_0_-4px_#f9cdc2] backdrop:bg-bottle-deep/75"
    >
      <form onSubmit={submit} noValidate>
        <p className="-mx-5 flex items-center justify-between border-b-[1.5px] border-dashed border-ink/50 px-5">
          <span className="font-bold text-stamp">No. {String(number).padStart(4, '0')}</span>
          <button type="button" className="min-h-11 font-semibold underline" onClick={close}>
            Cancel
          </button>
        </p>
        <h2 id="form-title" className="my-3 text-2xl leading-tight font-bold">
          {isNew ? 'New order' : 'Edit order'}
        </h2>

        <Field label="What needs to be done?" name="title" error={errors.title}>
          <input {...describe('title')} className={`${INPUT} font-pen text-xl`} autoComplete="off" value={draft.title} onChange={(e) => change({ title: e.target.value })} />
        </Field>

        <Field label="Chef" name="chefName" error={errors.chefName}>
          <input {...describe('chefName')} className={INPUT} list="chefs" autoComplete="off" value={draft.chefName} onChange={(e) => change({ chefName: e.target.value })} />
          <datalist id="chefs">
            {kitchen.chefs.map((chef) => (
              <option key={chef.id} value={chef.name} />
            ))}
          </datalist>
        </Field>

        <Field label="Deadline" name="deadline" error={errors.deadline}>
          <input {...describe('deadline')} className={INPUT} type="date" value={draft.deadline} onChange={(e) => change({ deadline: e.target.value })} />
        </Field>

        <fieldset className="mb-3 flex flex-wrap gap-x-5">
          <legend className="font-semibold">Priority</legend>
          {PRIORITIES.map((priority) => (
            <label key={priority} className="flex min-h-11 items-center gap-2">
              <input type="radio" name="priority" className="size-5 accent-ink" checked={draft.priority === priority} onChange={() => change({ priority })} />
              {PRIORITY_NAMES[priority]}
            </label>
          ))}
        </fieldset>

        <label className="mb-3 flex min-h-11 items-center gap-2">
          <input type="checkbox" className="size-5 shrink-0 accent-ink" checked={draft.outdoors} onChange={(e) => change({ outdoors: e.target.checked })} />
          It happens outdoors, so check the weather
        </label>
        {draft.outdoors && <PlacePicker place={draft.place} error={errors.place} onPick={(place) => change({ place })} />}

        <button className="min-h-12 w-full bg-ink text-lg font-bold text-paper transition hover:brightness-125 active:translate-y-0.5">
          {isNew ? 'Add order' : 'Save order'}
        </button>
        {!isNew && (
          <button type="button" className="mx-auto mt-2 block min-h-11 px-3 font-semibold text-stamp underline" onClick={remove}>
            Delete order
          </button>
        )}
      </form>
    </dialog>
  )
}

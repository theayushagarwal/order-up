import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { PlacePicker } from '../weather/PlacePicker'
import { checkOrder, type DraftErrors, type OrderDraft } from '../kitchen/checkOrder'
import { PRIORITIES, PRIORITY_NAMES, type Chef } from '../kitchen/types'

type Props = {
  start: OrderDraft // empty for a new order, filled in for an old one
  no: number
  isNew: boolean
  chefs: Chef[]
  today: string
  onSave: (draft: OrderDraft) => void
  onDelete: () => void
  onClose: () => void
}

/** The form for a new order and for editing one. It opens as soon as it is drawn. */
export function OrderForm({ start, no, isNew, chefs, today, onSave, onDelete, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(start)
  const [errors, setErrors] = useState<DraftErrors>({})

  const oldDeadline = isNew ? undefined : start.deadline
  const close = () => dialogRef.current?.close()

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
    onSave(draft)
    close()
  }

  return (
    <dialog ref={dialogRef} className="order-form" aria-labelledby="order-form-title" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <p className="face__stub">
          <span className="face__no">No. {String(no).padStart(4, '0')}</span>
          <button type="button" className="link" onClick={close}>
            Cancel
          </button>
        </p>
        <h2 id="order-form-title">{isNew ? 'New order' : 'Edit order'}</h2>

        <Field label="What needs to be done?" name="title" error={errors.title}>
          <input
            className="written"
            id="title"
            name="title"
            autoComplete="off"
            value={draft.title}
            aria-invalid={!!errors.title}
            aria-describedby="title-error"
            onChange={(e) => change({ title: e.target.value })}
          />
        </Field>

        <Field label="Chef" name="chefName" error={errors.chefName}>
          <input
            id="chefName"
            name="chefName"
            list="chefs"
            autoComplete="off"
            value={draft.chefName}
            aria-invalid={!!errors.chefName}
            aria-describedby="chefName-error"
            onChange={(e) => change({ chefName: e.target.value })}
          />
          <datalist id="chefs">
            {chefs.map((chef) => (
              <option key={chef.id} value={chef.name} />
            ))}
          </datalist>
        </Field>

        <Field label="Deadline" name="deadline" error={errors.deadline}>
          <input
            id="deadline"
            name="deadline"
            type="date"
            value={draft.deadline}
            aria-invalid={!!errors.deadline}
            aria-describedby="deadline-error"
            onChange={(e) => change({ deadline: e.target.value })}
          />
        </Field>

        <fieldset>
          <legend>Priority</legend>
          {PRIORITIES.map((priority) => (
            <label key={priority}>
              <input
                type="radio"
                name="priority"
                checked={draft.priority === priority}
                onChange={() => change({ priority })}
              />
              <span>{PRIORITY_NAMES[priority]}</span>
            </label>
          ))}
        </fieldset>

        <label className="check">
          <input
            type="checkbox"
            checked={draft.outdoors}
            onChange={(e) => change({ outdoors: e.target.checked })}
          />
          <span>It happens outdoors, so check the weather</span>
        </label>
        {draft.outdoors && (
          <PlacePicker place={draft.place} error={errors.place} onPick={(place) => change({ place })} />
        )}

        <button className="button button--main">{isNew ? 'Add order' : 'Save order'}</button>
        {!isNew && (
          <button
            type="button"
            className="link"
            onClick={() => {
              onDelete()
              close()
            }}
          >
            Delete order
          </button>
        )}
      </form>
    </dialog>
  )
}

function Field(props: { label: string; name: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={props.name}>{props.label}</label>
      {props.children}
      <p id={`${props.name}-error`} className="field__error">
        {props.error}
      </p>
    </div>
  )
}

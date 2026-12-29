import { useState, type FormEvent, type Ref } from 'react'
import { checkOrder, type DraftErrors, type OrderDraft } from '../kitchen/checkOrder'
import { PRIORITIES, PRIORITY_NAMES, type Chef } from '../kitchen/types'

type Props = {
  ref: Ref<HTMLDialogElement>
  chefs: Chef[]
  today: string
  nextNo: number
  onAdd: (draft: OrderDraft) => void
}

const EMPTY: OrderDraft = { title: '', chefName: '', deadline: '', priority: 'normal' }

export function OrderForm({ ref, chefs, today, nextNo, onAdd }: Props) {
  const [draft, setDraft] = useState(EMPTY)
  const [errors, setErrors] = useState<DraftErrors>({})

  const change = (part: Partial<OrderDraft>) => {
    const next = { ...draft, ...part }
    setDraft(next)
    // Once an error shows, it goes away as soon as the field is right.
    if (Object.keys(errors).length > 0) setErrors(checkOrder(next, today))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = checkOrder(draft, today)
    setErrors(found)
    const firstWrong = Object.keys(found)[0]
    if (firstWrong) {
      const field = event.currentTarget.elements.namedItem(firstWrong)
      if (field instanceof HTMLElement) field.focus()
      return
    }
    onAdd(draft)
    setDraft(EMPTY)
    event.currentTarget.closest('dialog')?.close()
  }

  return (
    <dialog ref={ref} className="order-form" aria-labelledby="order-form-title" onClose={() => setErrors({})}>
      <form onSubmit={submit} noValidate>
        <p className="face__stub">
          <span className="face__no">No. {String(nextNo).padStart(4, '0')}</span>
          <button type="button" className="link" onClick={(e) => e.currentTarget.closest('dialog')?.close()}>
            Cancel
          </button>
        </p>
        <h2 id="order-form-title">New order</h2>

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
            min={today}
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

        <button className="button button--main">Add order</button>
      </form>
    </dialog>
  )
}

function Field(props: { label: string; name: string; error?: string; children: React.ReactNode }) {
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

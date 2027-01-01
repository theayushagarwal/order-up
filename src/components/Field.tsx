import type { ReactNode } from 'react'

export const INPUT = 'min-h-11 w-full border-b-2 border-ink bg-transparent aria-invalid:border-stamp'

/** A label, its input and the message that says what to fix. */
export function Field(props: { label: string; name: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={props.name} className="font-semibold">
        {props.label}
      </label>
      {props.children}
      <p id={`${props.name}-error`} className="min-h-6 text-stamp">
        {props.error}
      </p>
    </div>
  )
}

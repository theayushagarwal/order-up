import { useEffect, useRef } from 'react'

const STAYS = 8000 // milliseconds

/** A short note after deleting an order, with the chance to take it back. */
export function UndoNote(props: { title: string; onUndo: () => void; onGone: () => void }) {
  const goneRef = useRef(props.onGone)
  goneRef.current = props.onGone

  useEffect(() => {
    const timer = setTimeout(() => goneRef.current(), STAYS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="undo" role="status">
      <span>Deleted "{props.title}".</span>
      <button
        className="link"
        onClick={() => {
          props.onUndo()
          props.onGone()
        }}
      >
        Undo
      </button>
    </div>
  )
}

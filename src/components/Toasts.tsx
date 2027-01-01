import { useEffect } from 'react'
import { useViewStore, type Toast } from '../store/useViewStore'

const STAYS = 5000 // milliseconds
const STAYS_WITH_ACTION = 8000

/** Short messages about what just happened. Screen readers read them out. */
export function Toasts() {
  const toasts = useViewStore((state) => state.toasts)
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex flex-col items-center gap-2 md:bottom-6"
    >
      {toasts.map((toast) => (
        <ToastNote key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

function ToastNote({ toast }: { toast: Toast }) {
  const dropToast = useViewStore((state) => state.dropToast)

  useEffect(() => {
    const timer = setTimeout(() => dropToast(toast.id), toast.action ? STAYS_WITH_ACTION : STAYS)
    return () => clearTimeout(timer)
  }, [toast, dropToast])

  return (
    <div data-paper className="pointer-events-auto flex max-w-full animate-lift-off items-center gap-3 bg-paper px-4 py-1.5 text-ink shadow-xl shadow-black/40">
      <span className="line-clamp-2">{toast.text}</span>
      {toast.action && (
        <button
          className="min-h-11 shrink-0 font-bold underline"
          onClick={() => {
            toast.action?.run()
            dropToast(toast.id)
          }}
        >
          {toast.action.label}
        </button>
      )}
    </div>
  )
}

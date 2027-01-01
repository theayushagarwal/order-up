import { useEffect, useRef, useState } from 'react'
import { useToday } from '../hooks/useToday'
import { checkOrder, type OrderDraft } from '../store/checkOrder'
import { readChat } from '../store/readChat'
import { PRIORITIES, PRIORITY_NAMES, type Priority } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'
import { INPUT } from './Field'

type Row = { key: number; keep: boolean; draft: OrderDraft }

/** Paste a group chat, check what was found, and add only the orders you approve. */
export function ChatModal() {
  const today = useToday()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const chefs = useOrderStore((state) => state.kitchen.chefs)
  const createOrder = useOrderStore((state) => state.createOrder)
  const openForm = useViewStore((state) => state.openForm)
  const showToast = useViewStore((state) => state.showToast)
  const [chat, setChat] = useState('')
  const [rows, setRows] = useState<Row[] | null>(null) // null until the chat is read
  const [checked, setChecked] = useState(false) // true after the first try to add
  const close = () => dialogRef.current?.close()

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }, [])

  const read = () => {
    const drafts = readChat(chat, chefs.map((chef) => chef.name), today)
    setRows(drafts.map((draft, key) => ({ key, keep: true, draft })))
    setChecked(false)
  }
  const change = (key: number, part: Partial<Row>) =>
    setRows((all) => all && all.map((row) => (row.key === key ? { ...row, ...part } : row)))

  const kept = rows?.filter((row) => row.keep) ?? []

  const add = () => {
    setChecked(true)
    if (kept.some((row) => Object.keys(checkOrder(row.draft, today)).length > 0)) return
    // New orders go on top, so add the last one first to keep the chat's order.
    for (const row of [...kept].reverse()) createOrder(row.draft)
    showToast(`Added ${kept.length} ${kept.length === 1 ? 'order' : 'orders'} from the chat.`)
    close()
  }

  return (
    <dialog
      ref={dialogRef}
      data-paper
      aria-labelledby="chat-title"
      onClose={() => openForm(null)}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(32rem,calc(100vw-1.5rem))] overflow-y-auto bg-paper px-5 pt-3 pb-5 text-ink backdrop:bg-bottle-deep/75"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="chat-title" className="text-2xl font-bold">
          Orders from a chat
        </h2>
        <button type="button" className="min-h-11 font-semibold underline" onClick={close}>
          Cancel
        </button>
      </div>

      <label htmlFor="chat" className="mt-2 block font-semibold">
        Paste the group chat
      </label>
      <textarea
        id="chat"
        rows={5}
        className="w-full border-2 border-ink bg-transparent p-2"
        placeholder={'Isha: Dev can you book the hall by Friday?\nDev: I will print the posters tomorrow'}
        value={chat}
        onChange={(e) => setChat(e.target.value)}
      />
      <button type="button" className="min-h-11 w-full border-2 border-ink font-bold disabled:opacity-50" disabled={!chat.trim()} onClick={read}>
        Find orders
      </button>
      <p className="mt-1 text-sm">It reads the text on your device and guesses. Check every order before adding it.</p>

      {rows?.length === 0 && <p role="status" className="mt-3 font-semibold">No orders found. Try lines like "Dev, book the hall by Friday".</p>}

      {rows?.map((row, i) => {
        const errors = checked && row.keep ? checkOrder(row.draft, today) : {}
        const set = (part: Partial<OrderDraft>) => change(row.key, { draft: { ...row.draft, ...part } })
        const label = `order ${i + 1}`
        return (
          <fieldset key={row.key} className={`mt-3 border-t-2 border-dashed border-ink/50 pt-2 ${row.keep ? '' : 'opacity-50'}`}>
            <label className="flex min-h-11 items-center gap-2 font-semibold">
              <input type="checkbox" className="size-5 accent-ink" checked={row.keep} onChange={(e) => change(row.key, { keep: e.target.checked })} />
              Add {label}
            </label>
            <input aria-label={`Title of ${label}`} aria-invalid={!!errors.title} className={INPUT} value={row.draft.title} onChange={(e) => set({ title: e.target.value })} />
            <div className="flex flex-wrap gap-2">
              <input aria-label={`Chef of ${label}`} aria-invalid={!!errors.chefName} className={`${INPUT} flex-1`} placeholder="Chef" list="chat-chefs" value={row.draft.chefName} onChange={(e) => set({ chefName: e.target.value })} />
              <input aria-label={`Deadline of ${label}`} aria-invalid={!!errors.deadline} className={`${INPUT} flex-1`} type="date" value={row.draft.deadline} onChange={(e) => set({ deadline: e.target.value })} />
              <select aria-label={`Priority of ${label}`} className={`${INPUT} flex-1`} value={row.draft.priority} onChange={(e) => set({ priority: e.target.value as Priority })}>
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {PRIORITY_NAMES[priority]}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-stamp">{Object.values(errors).join(' ')}</p>
          </fieldset>
        )
      })}
      <datalist id="chat-chefs">
        {chefs.map((chef) => (
          <option key={chef.id} value={chef.name} />
        ))}
      </datalist>

      {!!rows?.length && (
        <button type="button" className="mt-3 min-h-12 w-full bg-ink text-lg font-bold text-paper disabled:opacity-50" disabled={kept.length === 0} onClick={add}>
          Add {kept.length} {kept.length === 1 ? 'order' : 'orders'}
        </button>
      )}
    </dialog>
  )
}

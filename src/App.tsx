import { AppHeader } from './components/AppHeader'
import { ChatModal } from './components/ChatModal'
import { KanbanBoard } from './components/KanbanBoard'
import { KitchenView } from './components/KitchenView'
import { OrderModal } from './components/OrderModal'
import { Toasts } from './components/Toasts'
import { SpeedReadout } from './dev/SpeedReadout'
import { useOrderNews } from './hooks/useOrderNews'
import { useIsPhone } from './hooks/useMedia'
import { useOrderStore } from './store/useOrderStore'
import { useViewStore } from './store/useViewStore'

/** The kitchen on top, the board below it. On a phone the split is 45 to 55. */
export function App() {
  const isPhone = useIsPhone()
  const saved = useOrderStore((state) => state.saved)
  const form = useViewStore((state) => state.form)
  const openForm = useViewStore((state) => state.openForm)
  useOrderNews(isPhone)

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <div className="relative h-[45dvh] shrink-0 md:h-[46dvh]">
        <KitchenView />
        <AppHeader />
      </div>

      {!saved && (
        <p role="status" className="bg-paper px-4 py-2 font-semibold text-stamp">
          This browser isn't letting Order Up save. Your orders will be gone after a refresh.
        </p>
      )}

      <KanbanBoard isPhone={isPhone} />

      {isPhone && (
        <button
          onClick={() => openForm('new')}
          className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 min-h-12 bg-copper px-5 text-lg font-bold text-bottle-deep shadow-lg shadow-black/40 active:translate-y-0.5"
        >
          New order
        </button>
      )}

      {form === 'chat' && <ChatModal />}
      {form && form !== 'chat' && <OrderModal key={form} form={form} />}
      <Toasts />
      {import.meta.env.VITE_SPEED && <SpeedReadout />}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { DragDropProvider, DragOverlay } from '@dnd-kit/react'
import { useToday } from '../hooks/useToday'
import { stageOf } from '../store/orderChanges'
import { chefName } from '../store/selectors'
import { FOCUSES, STAGES, type Stage } from '../store/types'
import { useOrderStore } from '../store/useOrderStore'
import { useViewStore } from '../store/useViewStore'
import { DropTrays } from './DropTrays'
import { ExamplesNote } from './ExamplesNote'
import { FilterBar } from './FilterBar'
import { KanbanColumn } from './KanbanColumn'
import { TicketFace } from './OrderCard'
import { Overview } from './Overview'
import { StageTabs } from './StageTabs'
import { SwipePanels } from './SwipePanels'
import { withSpokenDrags } from './spokenDrags'

/** The board: three columns on a laptop, four swipeable tabs on a phone. */
export function KanbanBoard({ isPhone }: { isPhone: boolean }) {
  const [dragging, setDragging] = useState(false)
  const moveOrder = useOrderStore((state) => state.moveOrder)

  return (
    <DragDropProvider
      plugins={withSpokenDrags}
      onDragStart={() => setDragging(true)}
      onDragEnd={({ operation, canceled }) => {
        setDragging(false)
        const to = operation.target?.data.stage as Stage | undefined
        if (!canceled && operation.source && to) moveOrder(String(operation.source.id), to)
      }}
    >
      {isPhone ? <PhoneBoard /> : <LaptopBoard />}
      {isPhone && dragging && <DropTrays />}
      <DragOverlay dropAnimation={null}>{(source) => <HeldTicket id={String(source.id)} />}</DragOverlay>
    </DragDropProvider>
  )
}

function PhoneBoard() {
  return (
    <main className="tiles flex min-h-0 grow flex-col">
      <StageTabs />
      <SwipePanels>
        {(focus) => (focus === 'overview' ? <div className="p-4"><Overview /></div> : <KanbanColumn stage={focus} />)}
      </SwipePanels>
    </main>
  )
}

function LaptopBoard() {
  const { focus, setTravel, setLift } = useViewStore()
  useEffect(() => setTravel(FOCUSES.indexOf(focus)), [focus, setTravel])

  return (
    <main
      className="tiles min-h-0 grow overflow-y-auto"
      onScroll={(event) => setLift(Math.min(event.currentTarget.scrollTop / 400, 1))}
    >
      <div className="sticky top-0 z-3 flex items-center gap-6 bg-bottle px-8 py-2.5">
        <div className="w-xl max-w-full">
          <FilterBar />
        </div>
        <div className="ml-auto">
          <ExamplesNote />
        </div>
      </div>
      <div className="grid min-h-[calc(100%-4rem)] grid-cols-3 gap-4 px-5 pb-8">
        {STAGES.map((stage) => (
          <KanbanColumn key={stage} stage={stage} />
        ))}
      </div>
    </main>
  )
}

/** The ticket in your hand. */
function HeldTicket({ id }: { id: string }) {
  const kitchen = useOrderStore((state) => state.kitchen)
  const today = useToday()
  const stage = stageOf(kitchen, id)
  if (!stage) return null
  const order = kitchen.orders[id]
  return (
    <div className="scale-105 rotate-3 cursor-grabbing drop-shadow-2xl">
      <TicketFace order={order} chef={chefName(kitchen, order)} stage={stage} today={today} />
    </div>
  )
}

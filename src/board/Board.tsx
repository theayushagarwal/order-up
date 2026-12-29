import { useCallback, useState } from 'react'
import { DragDropProvider, DragOverlay } from '@dnd-kit/react'
import { STAGES, STAGE_NAMES, type Kitchen, type Stage } from '../kitchen/types'
import { stageOf } from '../kitchen/kitchenReducer'
import { Column } from './Column'
import { LiftedTicket } from './LiftedTicket'
import { PhoneTrays } from './PhoneTrays'
import { useIsPhone } from './hooks'
import { withSpokenDrags } from './spokenDrags'
import { glideTo, stopId } from '../scene/stops'

type Props = {
  kitchen: Kitchen
  today: string
  in3D: boolean // the columns become stops in the 3D kitchen
  onMove: (id: string, to: Stage) => void
  onEdit: (id: string) => void
}

/** The ticket that was just dropped, and the colour of the copy it still has to lose. */
export type Landing = { id: string; from: Stage }

export function Board({ kitchen, today, in3D, onMove, onEdit }: Props) {
  const isSmall = useIsPhone()
  const isPhone = isSmall && !in3D // the 3D kitchen shows all columns, one below the other
  const [openStage, setOpenStage] = useState<Stage>('todo')
  const [landing, setLanding] = useState<Landing | null>(null)
  const [dragging, setDragging] = useState(false)
  const clearLanding = useCallback(() => setLanding(null), [])

  const shownStages = isPhone ? [openStage] : STAGES

  return (
    <DragDropProvider
      plugins={withSpokenDrags}
      onDragStart={() => setDragging(true)}
      onDragEnd={({ operation, canceled }) => {
        setDragging(false)
        const id = operation.source?.id
        const to = operation.target?.data.stage as Stage | undefined
        if (canceled || typeof id !== 'string' || !to) return
        const from = stageOf(kitchen, id)
        if (!from || from === to) return
        // Moving back to an earlier stage has no copy to tear off.
        if (STAGES.indexOf(to) > STAGES.indexOf(from)) setLanding({ id, from })
        onMove(id, to)
        if (isPhone) setOpenStage(to)
      }}
    >
      {isPhone && (
        <nav className="stage-tabs" aria-label="Stages">
          {STAGES.map((stage) => (
            <button
              key={stage}
              aria-current={stage === openStage ? 'true' : undefined}
              onClick={() => setOpenStage(stage)}
            >
              {STAGE_NAMES[stage]} {kitchen.columns[stage].length}
            </button>
          ))}
        </nav>
      )}

      <main className={in3D ? 'stops' : 'board'}>
        {shownStages.map((stage) => {
          const column = (
            <Column
              key={stage}
              stage={stage}
              kitchen={kitchen}
              today={today}
              showHeading={!isPhone}
              landing={landing}
              onLanded={clearLanding}
              onMove={onMove}
              onEdit={onEdit}
            />
          )
          if (!in3D) return column
          return (
            <div key={stage} id={stopId(stage)} className="stop">
              <div className="stop__window" data-window />
              {column}
            </div>
          )
        })}
      </main>

      {in3D && (
        <nav className="stop-nav" aria-label="Stages">
          {STAGES.map((stage) => (
            <button key={stage} className={`sheet--${stage}`} onClick={() => glideTo(stopId(stage))}>
              {STAGE_NAMES[stage]} {kitchen.columns[stage].length}
            </button>
          ))}
        </nav>
      )}

      {(isPhone || in3D) && dragging && <PhoneTrays />}

      <DragOverlay dropAnimation={null}>
        {(source) => {
          const id = String(source.id)
          const stage = stageOf(kitchen, id)
          return stage ? (
            <LiftedTicket
              order={kitchen.orders[id]}
              chefs={kitchen.chefs}
              stage={stage}
              today={today}
            />
          ) : null
        }}
      </DragOverlay>
    </DragDropProvider>
  )
}

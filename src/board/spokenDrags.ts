import { Accessibility, type DragDropManagerInput } from '@dnd-kit/dom'
import { STAGE_NAMES, type Stage } from '../kitchen/types'

// What a screen reader says during a drag. Without this, the library reads out
// ids such as "demo-118".
type Thing = { data: { title?: string; stage?: Stage } } | null
type DragNews = { operation: { source: Thing; target: Thing }; canceled?: boolean }

const nameOf = (thing: Thing) =>
  thing?.data.title ?? (thing?.data.stage && STAGE_NAMES[thing.data.stage]) ?? ''

const spoken = Accessibility.configure({
  announcements: {
    dragstart: ({ operation: { source } }: DragNews) => `Picked up ${nameOf(source)}.`,
    dragover: ({ operation: { target } }: DragNews) => (target ? `Over ${nameOf(target)}.` : undefined),
    dragend: ({ operation: { source, target }, canceled }: DragNews) =>
      canceled || !target
        ? `${nameOf(source)} went back.`
        : `${nameOf(source)} dropped in ${nameOf(target)}.`,
  },
})

type Plugins = Extract<DragDropManagerInput['plugins'], (...args: never[]) => unknown>

export const withSpokenDrags: Plugins = (defaults) => [
  ...defaults.filter((plugin) => plugin !== Accessibility),
  spoken,
]

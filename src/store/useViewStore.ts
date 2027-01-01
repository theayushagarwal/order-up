import { create } from 'zustand'
import type { Focus, Stage } from './types'

// What is on the screen, apart from the orders themselves. The board and the
// 3D camera both read and write this, and that is how they stay together.

export const QUALITIES = ['high', 'balanced', 'low'] as const
export type Quality = (typeof QUALITIES)[number]
export type Toast = { id: number; text: string; action?: { label: string; run: () => void } }

type ViewStore = {
  focus: Focus
  picked: number // goes up when a station is tapped, so the column can light up
  travel: number // where a swipe is right now: 0 is Overview, 3 is Served
  lift: number // 0 to 1: how far the list is scrolled, which raises the camera
  glance: Stage | null // the camera looks here for a moment, then goes back
  quality: Quality
  slowedDown: boolean // true when the app itself lowered the quality
  form: string | null // 'new', 'chat', or the id of the order being edited
  toasts: Toast[]
  setFocus: (focus: Focus) => void
  pickStation: (stage: Stage) => void
  setTravel: (travel: number) => void
  setLift: (lift: number) => void
  setGlance: (glance: Stage | null) => void
  setQuality: (quality: Quality) => void
  stepDown: () => void
  openForm: (form: string | null) => void
  showToast: (text: string, action?: Toast['action']) => void
  dropToast: (id: number) => void
}

const QUALITY_KEY = 'order-up-quality'

function savedQuality(): Quality {
  try {
    return QUALITIES.find((quality) => quality === localStorage.getItem(QUALITY_KEY)) ?? 'high'
  } catch {
    return 'high'
  }
}

let nextToast = 1

export const useViewStore = create<ViewStore>((set, get) => ({
  focus: 'overview',
  picked: 0,
  travel: 0,
  lift: 0,
  glance: null,
  quality: savedQuality(),
  slowedDown: false,
  form: null,
  toasts: [],

  setFocus: (focus) => set({ focus, glance: null }),
  pickStation: (stage) => set({ focus: stage, glance: null, picked: get().picked + 1 }),
  setTravel: (travel) => set({ travel }),
  setLift: (lift) => set({ lift }),
  setGlance: (glance) => set({ glance }),
  setQuality: (quality) => {
    set({ quality, slowedDown: false })
    try {
      localStorage.setItem(QUALITY_KEY, quality)
    } catch {
      // Not remembered, but it still changes.
    }
  },
  /** Called when frames take too long. The person's own choice stays saved. */
  stepDown: () => {
    const lower = QUALITIES[QUALITIES.indexOf(get().quality) + 1]
    if (!lower) return
    set({ quality: lower, slowedDown: true })
    get().showToast(lower === 'low' ? 'Shadows and steam are off to keep it smooth.' : 'Lowered the 3D detail to keep it smooth.')
  },
  openForm: (form) => set({ form }),
  showToast: (text, action) => set({ toasts: [...get().toasts.slice(-1), { id: nextToast++, text, action }] }),
  dropToast: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) }),
}))

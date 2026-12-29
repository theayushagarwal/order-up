import { useEffect, useRef } from 'react'
import { toDateText } from '../kitchen/dates'
import { STAGES, type Kitchen, type Stage } from '../kitchen/types'
import type { OpenKitchen } from './openKitchen'
import { glideTo, placeFrom, stopId } from './stops'
import type { KitchenEvent } from './world'

type Props = { kitchen: Kitchen; onFail: () => void }

const STAGE_OF_EVENT: Record<KitchenEvent, Stage> = { new: 'todo', start: 'progress', serve: 'served' }
const GLIDE = 650 // milliseconds the page needs to scroll to a stop

/** What the 3D kitchen has to know about the orders. */
function stateOf(kitchen: Kitchen) {
  const today = toDateText(new Date())
  const { todo, progress, served } = kitchen.columns
  const late = [...todo, ...progress].some((id) => kitchen.orders[id].deadline < today)
  return { todo: todo.length, progress: progress.length, served: served.length, late }
}

/** Compares the kitchen before and after a change to see what just happened. */
export function whatHappened(before: Kitchen, after: Kitchen): KitchenEvent | null {
  const added = Object.keys(after.orders).filter((id) => !before.orders[id])
  if (added.length === 1 && after.nextNo > before.nextNo) return 'new'
  const arrived = (stage: Stage) => after.columns[stage].some((id) => before.orders[id] && !before.columns[stage].includes(id))
  if (arrived('progress')) return 'start'
  if (arrived('served')) return 'serve'
  return null
}

/** The canvas behind the page. It draws the kitchen and follows the scroll. */
export function KitchenCanvas({ kitchen, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const openRef = useRef<OpenKitchen | null>(null)
  const before = useRef(kitchen)

  useEffect(() => {
    const canvas = canvasRef.current!
    let closed = false
    let covered = false

    const follow = () => {
      const stops = STAGES.map((stage) => document.getElementById(stopId(stage))!.getBoundingClientRect().top)
      openRef.current?.world.travelTo(placeFrom(stops, window.innerHeight))
      // Nothing to draw while the tickets fill the whole screen.
      covered = [...document.querySelectorAll('[data-window]')].every((el) => {
        const { top, bottom } = el.getBoundingClientRect()
        return bottom < 0 || top > window.innerHeight
      })
    }
    const resize = () => {
      const panel = window.innerWidth >= 820 ? (document.querySelector('.column')?.clientWidth ?? 0) + 48 : 0
      openRef.current?.resize(canvas.clientWidth, canvas.clientHeight, panel)
      follow()
    }
    const lean = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') openRef.current?.world.leanTo((event.clientX / window.innerWidth - 0.5) * 0.7)
    }
    const poke = (event: MouseEvent) => {
      if ((event.target as Element).closest('[data-window]')) openRef.current?.world.poke()
    }
    const isHidden = () => covered || document.hidden || !!document.querySelector('dialog[open]')

    // three.js is big, so it is fetched only now, when the board already works.
    import('./openKitchen')
      .then(({ openKitchen }) => openKitchen(canvas, isHidden))
      .then((open) => {
        if (closed) return open.close()
        openRef.current = open
        open.world.setState(stateOf(before.current))
        resize()
        if (window.scrollY > 200) open.world.skipOpening()
        canvas.dataset.ready = 'true'
      })
      .catch(() => !closed && onFail())

    canvas.addEventListener('webglcontextlost', onFail)
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', lean)
    window.addEventListener('click', poke)
    return () => {
      closed = true
      openRef.current?.close()
      openRef.current = null
      canvas.removeEventListener('webglcontextlost', onFail)
      window.removeEventListener('scroll', follow)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', lean)
      window.removeEventListener('click', poke)
    }
  }, [onFail])

  // After every change: scroll to where it happens, then let the people act it out.
  useEffect(() => {
    const event = whatHappened(before.current, kitchen)
    before.current = kitchen
    if (!event) {
      openRef.current?.world.setState(stateOf(kitchen))
      return
    }
    glideTo(stopId(STAGE_OF_EVENT[event]))
    const timer = setTimeout(() => {
      openRef.current?.world.setState(stateOf(kitchen))
      openRef.current?.world.play(event)
    }, GLIDE)
    return () => clearTimeout(timer)
  }, [kitchen])

  return <canvas ref={canvasRef} className="kitchen-canvas" aria-hidden="true" />
}

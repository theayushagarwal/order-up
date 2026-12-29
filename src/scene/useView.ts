import { useCallback, useState } from 'react'
import { prefersLessMotion } from '../board/hooks'
import { has3D } from './stops'

const KEY = 'order-up-view'

function remembered(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/**
 * Decides between the 3D kitchen and the plain board. People who asked their
 * device for less motion start with the plain board, but can still switch.
 */
export function useView() {
  const [canSwitch, setCanSwitch] = useState(has3D)
  const [in3D, setView] = useState(() => {
    const choice = remembered()
    return has3D() && (choice ? choice === '3d' : !prefersLessMotion())
  })

  const setIn3D = (on: boolean) => {
    setView(on)
    window.scrollTo(0, 0)
    try {
      localStorage.setItem(KEY, on ? '3d' : 'plain')
    } catch {
      // Not remembered, but it still switches.
    }
  }
  /** When the 3D can't start or breaks, the board goes on without it. */
  const giveUp3D = useCallback(() => {
    setView(false)
    setCanSwitch(false)
  }, [])

  return { in3D, canSwitch, setIn3D, giveUp3D }
}

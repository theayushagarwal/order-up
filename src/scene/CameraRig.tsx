import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { useLessMotion } from '../hooks/useMedia'
import { FOCUSES } from '../store/types'
import { useViewStore } from '../store/useViewStore'
import { calm } from './motion'
import { lensFor, shotAt } from './shots'

const LOOK_AROUND = 0.42 // radians a drag can turn the view

/**
 * Moves the camera to what the board shows. It follows a swipe between tabs,
 * rises a little while a list scrolls, and looks at new events for a moment.
 * A drag on the picture turns the view, and it comes back by itself.
 */
export function CameraRig() {
  const { camera, size, gl, invalidate } = useThree()
  const lessMotion = useLessMotion()
  const look = useRef(new Vector3(0, 1.2, 0))
  const eye = useRef<Vector3 | null>(null)
  const turn = useRef({ now: 0, goal: 0 })
  const aspect = size.width / Math.max(size.height, 1)

  useEffect(() => {
    const lens = camera as PerspectiveCamera
    lens.fov = lensFor(aspect)
    lens.updateProjectionMatrix()
  }, [camera, aspect])

  // With less motion nothing is drawn until something changes, so ask for it.
  useEffect(() => (lessMotion ? useViewStore.subscribe(() => invalidate()) : undefined), [lessMotion, invalidate])

  useEffect(() => {
    const canvas = gl.domElement
    let lastX: number | null = null
    const down = (event: PointerEvent) => (lastX = event.clientX)
    const move = (event: PointerEvent) => {
      if (lastX === null) return
      const goal = turn.current.goal - ((event.clientX - lastX) / canvas.clientWidth) * 1.4
      turn.current.goal = MathUtils.clamp(goal, -LOOK_AROUND, LOOK_AROUND)
      lastX = event.clientX
      invalidate()
    }
    const up = () => {
      lastX = null
      turn.current.goal = 0
      invalidate()
    }
    canvas.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl, invalidate])

  useFrame((_, delta) => {
    const { travel, glance, lift } = useViewStore.getState()
    const goal = shotAt(glance ? FOCUSES.indexOf(glance) : travel, aspect)
    goal.eye.y += lift * 0.55

    // The first picture starts close to the stove and pulls back.
    if (!eye.current) eye.current = lessMotion ? goal.eye.clone() : new Vector3(0.5, 1.5, 2.4)
    const dt = calm(delta)
    const speed = lessMotion ? 1000 : 3.4
    for (const axis of ['x', 'y', 'z'] as const) {
      eye.current[axis] = MathUtils.damp(eye.current[axis], goal.eye[axis], speed, dt)
      look.current[axis] = MathUtils.damp(look.current[axis], goal.look[axis], speed, dt)
    }
    turn.current.now = MathUtils.damp(turn.current.now, turn.current.goal, lessMotion ? 1000 : 6, dt)

    camera.position.copy(eye.current).sub(look.current).applyAxisAngle(UP, turn.current.now).add(look.current)
    camera.lookAt(look.current)
  })

  return null
}

const UP = new Vector3(0, 1, 0)

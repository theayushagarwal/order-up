import { useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useLessMotion } from '../hooks/useMedia'
import { useViewStore, type Quality } from '../store/useViewStore'
import { CameraRig } from './CameraRig'
import { FrameWatch } from './FrameWatch'
import { Lighting } from './Lighting'
import { MaterialsContext, useMakeMaterials } from './materials'
import { PassCounter } from './PassCounter'
import { PrepStation } from './PrepStation'
import { Room } from './Room'
import { Waiter } from './staff/Waiter'
import { StoveStation } from './StoveStation'

// How sharp the picture is, in real pixels per page pixel.
const SHARPNESS: Record<Quality, [number, number]> = { high: [1, 1.5], balanced: [1, 1.25], low: [1, 1] }

type Props = { onReady: () => void; onLost: () => void }

/** The whole 3D kitchen. This file and three.js load after the board. */
export default function KitchenScene({ onReady, onLost }: Props) {
  const quality = useViewStore((state) => state.quality)
  const formIsOpen = useViewStore((state) => state.form !== null)
  const lessMotion = useLessMotion()

  return (
    <Canvas
      // The kitchen stands still behind an open form, which keeps typing quick.
      frameloop={lessMotion || formIsOpen ? 'demand' : 'always'}
      dpr={SHARPNESS[quality]}
      shadows="percentage"
      camera={{ near: 0.3, far: 30 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      role="img"
      aria-label="The kitchen in 3D. The board below has the same orders."
      className="touch-pan-y"
    >
      <color attach="background" args={['#1c1712']} />
      <Kitchen />
      <ContextWatch onReady={onReady} onLost={onLost} />
      {!lessMotion && <FrameWatch />}
    </Canvas>
  )
}

function Kitchen() {
  const materials = useMakeMaterials()
  return (
    <MaterialsContext value={materials}>
      <CameraRig />
      <Lighting />
      <Room />
      <PrepStation />
      <StoveStation />
      <PassCounter />
      <Waiter />
    </MaterialsContext>
  )
}

/** Tells the page when the kitchen is there, and when the graphics chip dropped it. */
function ContextWatch({ onReady, onLost }: Props) {
  const canvas = useThree((state) => state.gl.domElement)
  useEffect(() => {
    onReady()
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [canvas, onReady, onLost])
  return null
}

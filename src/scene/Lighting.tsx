import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useViewStore } from '../store/useViewStore'
import { Reflections } from './Reflections'

/**
 * One soft light from above and below, one lamp that casts shadows, and a set of
 * glowing panels that only the metal and the glaze reflect. The pendant lamps
 * glow by themselves, see PendantLamps.tsx.
 */
export function Lighting() {
  const quality = useViewStore((state) => state.quality)
  const gl = useThree((state) => state.gl)

  // Shadows are redrawn every second frame, or every fourth. Nobody sees the difference.
  const every = quality === 'high' ? 2 : 4
  const frame = useRef(0)
  useEffect(() => {
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    return () => {
      gl.shadowMap.autoUpdate = true
    }
  }, [gl, quality])
  useFrame(() => {
    frame.current++
    if (frame.current % every === 0) gl.shadowMap.needsUpdate = true
  })

  return (
    <>
      <hemisphereLight args={['#ffe2bd', '#5a4536', 1.15]} />
      <directionalLight
        position={[-3.2, 5.2, 4.4]}
        intensity={2.5}
        color="#ffdcae"
        castShadow={quality !== 'low'}
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.025}
        shadow-bias={-0.0004}
      >
        {/* Just the counters and the people, so the 1024 pixels are not wasted. */}
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 2.4, -2.6, 2, 12]} />
      </directionalLight>
      <Reflections />
    </>
  )
}

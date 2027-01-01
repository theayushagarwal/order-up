import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useViewStore } from '../store/useViewStore'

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
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#2a211b']} />
        <Lightformer intensity={5} color="#ffd9a6" position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[12, 1.2, 1]} />
        <Lightformer intensity={2.2} color="#ffe9cf" position={[-5, 2, 4]} target={[0, 1, 0]} scale={[2, 3, 1]} />
        <Lightformer intensity={1.2} color="#bcd8ff" position={[6, 2.5, 3]} target={[0, 1, 0]} scale={[1.6, 3, 1]} />
        {/* A wide, pale panel in front, so the steel doors look bright and cool. */}
        <Lightformer intensity={1.5} color="#f3f4f0" position={[0, 2.6, 7]} target={[0, 1, 0]} scale={[16, 2.4, 1]} />
        <Lightformer intensity={0.5} color="#dfe6e6" position={[0, 0.2, 7]} target={[0, 1, 0]} scale={[16, 1.6, 1]} />
      </Environment>
    </>
  )
}

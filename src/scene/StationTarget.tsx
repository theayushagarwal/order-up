import { useState } from 'react'
import { useCursor } from '@react-three/drei'
import type { Stage } from '../store/types'
import { useViewStore } from '../store/useViewStore'
import { STATION_WIDTH } from './layout'

const SLIP = 8 // pixels a finger may move and still count as a tap

/**
 * An unseen box around a station and the person who works there. A tap on it
 * picks that column on the board. Only these three boxes are checked for taps,
 * which is much faster than checking every spoon.
 */
export function StationTarget({ stage }: { stage: Stage }) {
  const pickStation = useViewStore((state) => state.pickStation)
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  return (
    <mesh
      position={[0, 1.15, 0]}
      visible={false}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        if (event.delta < SLIP) pickStation(stage)
      }}
    >
      <boxGeometry args={[STATION_WIDTH + 0.5, 2.3, 1.7]} />
    </mesh>
  )
}

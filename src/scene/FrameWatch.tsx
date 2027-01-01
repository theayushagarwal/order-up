import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useViewStore } from '../store/useViewStore'
import { makeFrameCheck } from './frameCheck'

/** Lowers the quality by itself when the 3D gets slow. */
export function FrameWatch() {
  const quality = useViewStore((state) => state.quality)
  const check = useRef({ quality, isSlow: makeFrameCheck() })
  if (check.current.quality !== quality) check.current = { quality, isSlow: makeFrameCheck() }

  useFrame((_, delta) => {
    if (check.current.isSlow(delta)) useViewStore.getState().stepDown()
  })
  return null
}

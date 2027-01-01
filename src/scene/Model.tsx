import { useEffect, useMemo } from 'react'
import { useMaterials } from './materials'
import { Parts } from './parts'

type Props = {
  build: (parts: Parts) => void // keep this function outside the component
  castShadow?: boolean
}

/** Draws an object made of parts, and frees its shapes when it goes away. */
export function Model({ build, castShadow = true }: Props) {
  const materials = useMaterials()
  const pieces = useMemo(() => {
    const parts = new Parts()
    build(parts)
    return parts.finish()
  }, [build])
  useEffect(() => () => pieces.forEach((piece) => piece.geometry.dispose()), [pieces])

  return pieces.map(({ material, geometry }) => (
    <mesh
      key={material}
      geometry={geometry}
      material={materials[material]}
      castShadow={castShadow && material !== 'glow'}
      receiveShadow={material !== 'glow'}
      dispose={null} // the material is shared, and the shapes are freed above
    />
  ))
}

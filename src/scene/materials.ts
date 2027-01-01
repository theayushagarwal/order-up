import { createContext, useContext, useEffect, useMemo } from 'react'
import { MeshStandardMaterial, type MeshStandardMaterialParameters, type Texture } from 'three'
import { brushedMetal, floorTiles, plaster, softSpot, woodGrain } from './textures'

const NAMES = ['steel', 'copper', 'brass', 'iron', 'wood', 'floor', 'plaster', 'ceramic', 'matte', 'cloth', 'skin', 'glow'] as const
export type MaterialName = (typeof NAMES)[number]
export type KitchenMaterials = Record<MaterialName, MeshStandardMaterial> & { spot: Texture }

/** One of each material for the whole kitchen. Every object shares them. */
function makeMaterials() {
  const brushed = brushedMetal()
  const grain = woodGrain()
  const stone = floorTiles()
  const wall = plaster()
  const spot = softSpot()
  const make = (look: MeshStandardMaterialParameters) => new MeshStandardMaterial({ vertexColors: true, ...look })

  const materials: KitchenMaterials = {
    steel: make({ metalness: 0.95, roughness: 0.62, roughnessMap: brushed, bumpMap: brushed, bumpScale: 0.25 }),
    copper: make({ metalness: 1, roughness: 0.42, roughnessMap: brushed }),
    brass: make({ metalness: 1, roughness: 0.28 }),
    iron: make({ metalness: 0.35, roughness: 0.55 }),
    wood: make({ map: grain, bumpMap: grain, bumpScale: 0.6, roughness: 0.58 }),
    floor: make({ map: stone, roughness: 0.34 }),
    plaster: make({ map: wall, roughness: 0.95 }),
    ceramic: make({ roughness: 0.16 }),
    matte: make({ roughness: 0.75 }),
    cloth: make({ roughness: 0.92 }),
    skin: make({ roughness: 0.62 }),
    glow: make({ emissive: '#ffb45e', emissiveIntensity: 1.5, roughness: 0.4 }),
    spot,
  }
  const dispose = () => {
    NAMES.forEach((name) => materials[name].dispose())
    ;[brushed, grain, stone, wall, spot].forEach((texture) => texture.dispose())
  }
  return { materials, dispose }
}

/** Makes the materials once, and frees their memory when the kitchen goes away. */
export function useMakeMaterials(): KitchenMaterials {
  const { materials, dispose } = useMemo(makeMaterials, [])
  useEffect(() => dispose, [dispose])
  return materials
}

export const MaterialsContext = createContext<KitchenMaterials | null>(null)

export function useMaterials(): KitchenMaterials {
  const materials = useContext(MaterialsContext)
  if (!materials) throw new Error('useMaterials needs a MaterialsContext around it.')
  return materials
}

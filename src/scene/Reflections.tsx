import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, Vector3 } from 'three'

type Panel = { color: string; power: number; at: [number, number, number]; size: [number, number] }

// A dark room with a few glowing panels. Only shiny things show it.
const ROOM = '#2a211b'
const PANELS: Panel[] = [
  { color: '#ffd9a6', power: 5, at: [0, 5, 1], size: [12, 1.2] }, // the lamps above
  { color: '#ffe9cf', power: 2.2, at: [-5, 2, 4], size: [2, 3] }, // a doorway on the left
  { color: '#bcd8ff', power: 1.2, at: [6, 2.5, 3], size: [1.6, 3] }, // evening sky on the right
  { color: '#f3f4f0', power: 1.5, at: [0, 2.6, 7], size: [16, 2.4] }, // keeps the steel doors bright
  { color: '#dfe6e6', power: 0.5, at: [0, 0.2, 7], size: [16, 1.6] },
]

/** Metal looks like metal only when it has something to reflect. This is drawn once. */
export function Reflections() {
  const { gl, scene } = useThree()

  useEffect(() => {
    const room = new Scene()
    room.background = new Color(ROOM)
    const shape = new PlaneGeometry()
    const materials = PANELS.map(({ color, power, at, size }) => {
      const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide })
      const panel = new Mesh(shape, material)
      panel.position.set(...at)
      panel.scale.set(size[0], size[1], 1)
      panel.lookAt(new Vector3(0, 1, 0))
      room.add(panel)
      return material
    })
    const maker = new PMREMGenerator(gl)
    const picture = maker.fromScene(room, 0.02)
    scene.environment = picture.texture

    maker.dispose()
    shape.dispose()
    materials.forEach((material) => material.dispose())
    return () => {
      scene.environment = null
      picture.dispose()
    }
  }, [gl, scene])

  return null
}

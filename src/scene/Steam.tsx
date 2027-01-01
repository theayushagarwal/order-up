import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute, MathUtils, ShaderMaterial, type PerspectiveCamera } from 'three'
import { useViewStore } from '../store/useViewStore'
import { calm } from './motion'
import { useDisposable } from './useDisposable'

const COUNT = 44

// Each puff is one point. The graphics chip moves and fades all of them, so
// the page only has to send one number per frame: the time.
const VERTEX = `
  attribute vec4 puff; // start time, speed, sideways drift, size
  uniform float time, amount, pixels;
  varying float strength;
  void main() {
    float life = fract(time * puff.y + puff.x);
    vec3 at = position;
    at.y += life * 0.95;
    at.x += sin(life * 5.0 + puff.x * 20.0) * 0.05 + puff.z * life;
    strength = sin(3.14159 * sqrt(life)) * (1.0 - life) * step(puff.x, amount);
    vec4 seen = modelViewMatrix * vec4(at, 1.0);
    gl_Position = projectionMatrix * seen;
    gl_PointSize = puff.w * (0.45 + life * 1.5) * pixels / -seen.z;
  }`
const FRAGMENT = `
  varying float strength;
  void main() {
    float edge = 1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(1.0, 0.965, 0.92, edge * edge * strength * 0.62);
  }`

type Props = {
  from: [number, number, number]
  spread: number
  /** How much steam there should be right now, from 0 to 1. */
  amount: () => number
}

/** Steam that rises from a pot. It is left out completely on low quality. */
export function Steam({ from, spread, amount }: Props) {
  const isLow = useViewStore((state) => state.quality === 'low')
  const { size, viewport, camera } = useThree()
  const shape = useDisposable(() => makePuffs(spread))
  const material = useDisposable(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: { time: { value: 0 }, amount: { value: 0 }, pixels: { value: 1000 } },
        transparent: true,
        depthWrite: false,
      }),
  )
  const now = useRef(0)
  const fov = (camera as PerspectiveCamera).fov
  const pixels = useMemo(() => (size.height * viewport.dpr) / 2 / Math.tan(MathUtils.degToRad(fov) / 2), [size.height, viewport.dpr, fov])
  useEffect(() => {
    material.uniforms.pixels.value = pixels
  }, [material, pixels])

  useFrame((_, dt) => {
    now.current = MathUtils.damp(now.current, amount(), 2.5, calm(dt))
    material.uniforms.amount.value = now.current
    material.uniforms.time.value += calm(dt)
  })

  if (isLow) return null
  return <points position={from} geometry={shape} material={material} frustumCulled={false} renderOrder={3} />
}

function makePuffs(spread: number) {
  const places = new Float32Array(COUNT * 3)
  const puffs = new Float32Array(COUNT * 4)
  for (let i = 0; i < COUNT; i++) {
    const turn = i * 2.4
    const out = spread * Math.sqrt(i / COUNT)
    places.set([Math.cos(turn) * out, 0, Math.sin(turn) * out], i * 3)
    puffs.set([(i * 0.618) % 1, 0.28 + ((i * 7) % 10) * 0.016, (((i * 3) % 7) / 7 - 0.5) * 0.22, 0.16 + ((i * 5) % 6) * 0.02], i * 4)
  }
  const shape = new BufferGeometry()
  shape.setAttribute('position', new Float32BufferAttribute(places, 3))
  shape.setAttribute('puff', new Float32BufferAttribute(puffs, 4))
  return shape
}

import { NeutralToneMapping, PCFShadowMap, PMREMGenerator, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { makeWorld } from './world'

// How sharp the picture is, in real pixels per CSS pixel. A slow phone steps down.
const SHARPNESS = [1.75, 1.35, 1]
const SLOW = 24 // milliseconds per frame, about 40 frames a second

export type OpenKitchen = Awaited<ReturnType<typeof openKitchen>>

/** Starts drawing the kitchen on a canvas. This file and three.js load after the board. */
export async function openKitchen(canvas: HTMLCanvasElement, isHidden: () => boolean) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  const world = makeWorld()
  // Something for the copper and steel to reflect.
  const reflections = new PMREMGenerator(renderer)
  world.scene.environment = reflections.fromScene(new RoomEnvironment(), 0.04).texture
  world.scene.environmentIntensity = 0.45
  reflections.dispose()

  let level = 0
  let size = { w: 1, h: 1, panel: 0 }
  const resize = (w = size.w, h = size.h, panel = size.panel) => {
    size = { w, h, panel }
    const pixels = Math.min(window.devicePixelRatio, SHARPNESS[level])
    renderer.setPixelRatio(pixels)
    renderer.setSize(w, h, false)
    world.resize(w, h, panel, pixels)
  }
  resize(canvas.clientWidth, canvas.clientHeight)
  await renderer.compileAsync(world.scene, world.camera)

  let frame = 0
  let last = 0
  let count = 0
  let slowness = 16

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    const passed = now - last
    // While the camera rests, 60 pictures a second are plenty, also on a 120 Hz screen.
    if (world.resting() && passed < 12) return
    last = now
    if (isHidden() || passed > 500 || passed <= 0) return

    world.update(Math.min(passed, 50) / 1000)
    if (count % 600 === 0) world.setTime(new Date())
    renderer.shadowMap.needsUpdate = count % 2 === 0 // shadows can lag one frame
    renderer.render(world.scene, world.camera)
    count++

    slowness = slowness * 0.97 + passed * 0.03
    if (count > 90 && slowness > SLOW && level < SHARPNESS.length - 1) {
      level++
      count = 0
      slowness = 16
      resize()
    }
  }
  frame = requestAnimationFrame(draw)

  return {
    world,
    resize,
    close() {
      cancelAnimationFrame(frame)
      renderer.dispose()
    },
  }
}

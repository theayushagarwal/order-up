import { AmbientLight, Color, DirectionalLight, Fog, HemisphereLight, PerspectiveCamera, PointLight, Scene } from 'three'
import { makeChefAct } from './chef'
import { makeSteam } from './effects'
import { makeAlarm, makeClockHands, makeDoors, makeSign } from './props'
import { makeRoom } from './room'
import { ease, mix, smooth } from './script'
import { STOPS } from './shapes'
import { makeWaiterAct } from './waiter'

export type KitchenEvent = 'new' | 'start' | 'serve'
export type KitchenState = { todo: number; progress: number; served: number; late: boolean }

/** Where the camera stands (x is beside the stop) and what it looks at, per stop. */
const SHOTS = [
  { x: STOPS.door, side: 0, eye: 1.7, look: 1.95, tall: 4.3 },
  { x: STOPS.rail, side: 0.7, eye: 2.3, look: 1.62, tall: 3.7 },
  { x: STOPS.stove, side: -0.5, eye: 1.95, look: 1.62, tall: 3.7 },
  { x: STOPS.pass, side: 0.6, eye: 2.5, look: 1.55, tall: 3.7 },
]
const LENS = 32 // degrees
const WIDE = 3.7 // how much of the kitchen must fit from left to right

/**
 * The whole 3D kitchen without the canvas: it knows the orders and the scroll
 * position, and `update` moves everything a little further.
 */
export function makeWorld() {
  const scene = new Scene()
  scene.background = new Color('#23696b')
  scene.fog = new Fog('#23696b', 16, 34)

  const sky = new HemisphereLight('#fffdf8', '#c9a596', 0.85)
  const sun = new DirectionalLight('#fff7ea', 2.7)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -4.2, right: 4.2, top: 4, bottom: -4, near: 1, far: 16 })
  const glow = new PointLight('#ff8a3c', 0, 5, 1.6)
  glow.position.set(STOPS.stove, 1.6, 0.5)
  const red = new AmbientLight('#ff2a1a', 0)
  scene.add(sky, sun, sun.target, glow, red)

  const steam = makeSteam()
  const chef = makeChefAct(steam)
  const waiter = makeWaiterAct(steam)
  const [doorL, doorR] = makeDoors()
  const { sign, shine } = makeSign()
  const { hands, setTime } = makeClockHands()
  const alarm = makeAlarm()
  scene.add(makeRoom(), chef.group, waiter.group, steam.points, doorL, doorR, sign, alarm, ...hands)

  const camera = new PerspectiveCamera(LENS, 1, 0.1, 60)
  const state: KitchenState = { todo: 0, progress: 0, served: 0, late: false }
  const size = { w: 1, h: 1, panel: 0 }
  let goal = 0 // where the scroll position says the camera should be, 0 to 3
  let place = 0 // where it is now
  let lean = 0
  let leanGoal = 0
  let doorSwing = 0
  let time = 0

  const distanceFor = (tall: number) => {
    const half = Math.tan((LENS * Math.PI) / 360)
    // Phones show the kitchen in the top 56% of the screen, laptops beside the panel.
    const shareW = (size.w - size.panel) / size.h
    const shareH = size.panel ? 0.9 : 0.56
    return Math.max(tall / shareH, WIDE / shareW) / 2 / half
  }

  const aim = (opening: number) => {
    const from = SHOTS[Math.floor(Math.min(place, 2.999))]
    const to = SHOTS[Math.floor(Math.min(place, 2.999)) + 1]
    const k = smooth(place - Math.floor(Math.min(place, 2.999)))
    const between = Math.sin(k * Math.PI) // 1 half way: the camera steps back while it travels
    const x = mix(from.x, to.x, k)
    const look = mix(from.look, to.look, k)
    const distance = distanceFor(mix(from.tall, to.tall, k)) * (1 + between * 0.12) * mix(0.42, 1, opening)
    camera.position.set(x + mix(from.side, to.side, k) + lean, mix(from.eye, to.eye, k) + between * 0.25, distance)
    camera.lookAt(x + lean * 0.3, mix(2.75, look, opening), 0)
    // Slides the picture so the middle of the shot sits in the free part of the screen.
    if (size.panel) camera.setViewOffset(size.w, size.h, size.panel / 2, 0, size.w, size.h)
    else camera.setViewOffset(size.w, size.h, 0, size.h * 0.2, size.w, size.h)
  }

  const update = (dt: number) => {
    time += dt
    const opening = smooth(Math.min(Math.max((time - 0.35) / 2.1, 0), 1))
    place = ease(place, goal, 7, dt)
    lean = ease(lean, leanGoal, 4, dt)
    aim(opening)

    chef.update(dt, time, state.progress, state.late)
    waiter.update(dt, time, time < 0.9 ? 0 : Math.round(place))
    steam.update(dt)

    // The doors swing when the waiter goes through, and settle by themselves.
    const near = Math.max(0, 1 - Math.abs(waiter.at.z + 1.5) / 0.9) * (Math.abs(waiter.at.x - STOPS.door) < 1 ? 1 : 0)
    doorSwing = ease(doorSwing, near * 1.35, near > doorSwing ? 14 : 2.4, dt)
    const flap = doorSwing * (near > 0.1 ? 1 : Math.cos(time * 7))
    doorL.rotation.y = -flap
    doorR.rotation.y = flap

    // The neon sign stutters once and then stays on.
    shine(time < 0.5 ? 0 : time < 1.3 ? (Math.sin(time * 47) > 0.1 ? 1 : 0.15) : 0.94 + Math.sin(time * 3) * 0.06)

    const alert = state.late ? 0.5 + 0.5 * Math.sin(time * 5) : 0
    alarm.rotation.y = state.late ? time * 6 : 0
    alarm.scale.setScalar(state.late ? 1 + alert * 0.08 : 0.8)
    red.intensity = alert * 0.8 * Math.max(0, 1 - Math.abs(place - 2)) // only felt near the stove
    glow.intensity = chef.flame() * (5 + Math.sin(time * 21) + Math.sin(time * 13)) * (state.progress || chef.flame() > 0.6 ? 1 : 0.3)

    // The lamp follows the camera in small steps, so shadow edges don't crawl.
    const middle = Math.round(camera.position.x * 8) / 8
    sun.position.set(middle - 2.6, 6, 5.5)
    sun.target.position.set(middle, 0.9, -0.3)
  }

  return {
    scene,
    camera,
    update,
    setTime,
    /** The scroll position: 0 is the door, 3 is the pass. */
    travelTo: (stop: number) => (goal = Math.min(Math.max(stop, 0), 3)),
    jumpTo: (stop: number) => (place = goal = stop),
    skipOpening: () => (time = Math.max(time, 3)),
    leanTo: (x: number) => (leanGoal = x),
    resting: () => Math.abs(place - goal) < 0.002,
    resize(w: number, h: number, panel: number, pixels: number) {
      Object.assign(size, { w, h, panel })
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      steam.setPixels((h * pixels) / 2 / Math.tan((LENS * Math.PI) / 360))
    },
    setState(next: KitchenState) {
      Object.assign(state, next)
      waiter.setCounts(next.todo, next.served)
    },
    /** A tap on the picture gets a small answer from whoever is there. */
    poke() {
      const answers = [
        () => {
          waiter.greet()
          doorSwing = 0.8
        },
        waiter.shake,
        chef.flare,
        waiter.ring,
      ]
      answers[Math.round(place)]()
    },
    play(event: KitchenEvent) {
      if (event === 'new') waiter.hangTicket()
      if (event === 'start') chef.flare()
      if (event === 'serve') waiter.bringPlate()
    },
  }
}

import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three'

// Every surface pattern is painted on a small canvas when the scene starts, so
// there is no image to download and nothing that can be missing.

const SIZE = 512

/** The same "random" numbers on every visit, so the kitchen always looks the same. */
export function makeRandom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function paint(draw: (pen: CanvasRenderingContext2D) => void, isColor: boolean): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const pen = canvas.getContext('2d')
  if (!pen) throw new Error('This browser gave no 2D canvas to paint the textures on.')
  draw(pen)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 4
  if (isColor) texture.colorSpace = SRGBColorSpace
  return texture
}

const gray = (value: number, alpha = 1) => `rgb(${value} ${value} ${value} / ${alpha})`

/** Fine lines along the metal. Used for how rough the steel is, and for tiny bumps. */
export const brushedMetal = () =>
  paint((pen) => {
    const random = makeRandom(7)
    pen.fillStyle = gray(150)
    pen.fillRect(0, 0, SIZE, SIZE)
    for (let i = 0; i < 2600; i++) {
      pen.fillStyle = gray(90 + random() * 150, 0.16)
      const width = 60 + random() * 380
      const x = random() * SIZE
      const y = Math.floor(random() * SIZE)
      pen.fillRect(x, y, width, 1)
      pen.fillRect(x - SIZE, y, width, 1) // the same line again, so the edges meet
    }
  }, false)

/** Wood grain in light greys. The colour of each piece of wood is multiplied in. */
export const woodGrain = () =>
  paint((pen) => {
    const random = makeRandom(21)
    pen.fillStyle = gray(222)
    pen.fillRect(0, 0, SIZE, SIZE)
    const PLANKS = 4
    for (let plank = 0; plank < PLANKS; plank++) {
      const top = (plank * SIZE) / PLANKS
      const height = SIZE / PLANKS
      pen.save()
      pen.beginPath()
      pen.rect(0, top, SIZE, height)
      pen.clip()
      pen.fillStyle = gray(150 + random() * 90, 0.35)
      pen.fillRect(0, top, SIZE, height)
      const waves = 1 + Math.floor(random() * 2)
      const phase = random() * 6
      for (let line = 0; line < 46; line++) {
        pen.strokeStyle = gray(60 + random() * 80, 0.1 + random() * 0.22)
        pen.lineWidth = 0.6 + random() * 1.8
        const y = top + (line / 46) * height
        const swing = 2 + random() * 5
        pen.beginPath()
        for (let x = 0; x <= SIZE; x += 16) pen.lineTo(x, y + Math.sin((x / SIZE) * Math.PI * 2 * waves + phase) * swing)
        pen.stroke()
      }
      pen.restore()
      pen.fillStyle = gray(40, 0.55)
      pen.fillRect(0, top, SIZE, 1.5)
    }
  }, true)

/** A bistro floor: pale and dark stone in turns, with veins and sunk grout. */
export const floorTiles = () =>
  paint((pen) => {
    const random = makeRandom(5)
    const half = SIZE / 2
    for (let i = 0; i < 4; i++) {
      const pale = i === 0 || i === 3
      const x = (i % 2) * half
      const y = Math.floor(i / 2) * half
      pen.save()
      pen.beginPath()
      pen.rect(x, y, half, half)
      pen.clip()
      pen.fillStyle = pale ? '#cdbfa6' : '#2c3a36'
      pen.fillRect(x, y, half, half)
      for (let cloud = 0; cloud < 60; cloud++) {
        pen.fillStyle = pale ? `rgb(${random() > 0.5 ? '255 246 226' : '120 100 76'} / 0.06)` : `rgb(${random() > 0.5 ? '96 122 112' : '8 14 12'} / 0.09)`
        pen.beginPath()
        pen.ellipse(x + random() * half, y + random() * half, 10 + random() * 50, 6 + random() * 24, random() * 3, 0, 7)
        pen.fill()
      }
      for (let vein = 0; vein < 5; vein++) {
        pen.strokeStyle = pale ? 'rgb(120 98 72 / 0.28)' : 'rgb(196 214 204 / 0.2)'
        pen.lineWidth = 0.6 + random()
        let vx = x + random() * half
        let vy = y
        pen.beginPath()
        pen.moveTo(vx, vy)
        while (vy < y + half) pen.lineTo((vx += (random() - 0.45) * 34), (vy += 10 + random() * 16))
        pen.stroke()
      }
      pen.restore()
      pen.strokeStyle = '#4d463c'
      pen.lineWidth = 5
      pen.strokeRect(x, y, half, half)
    }
  }, true)

/** Trowel marks for the plaster above the tiles. */
export const plaster = () =>
  paint((pen) => {
    const random = makeRandom(11)
    pen.fillStyle = gray(232)
    pen.fillRect(0, 0, SIZE, SIZE)
    for (let i = 0; i < 500; i++) {
      pen.fillStyle = gray(random() > 0.5 ? 255 : 170, 0.05)
      const r = 14 + random() * 60
      pen.beginPath()
      pen.ellipse(random() * SIZE, random() * SIZE, r, r * 0.3, random() * 3, 0, 7)
      pen.fill()
    }
  }, true)

/** A soft round spot, for the light around a lamp and the shade under a counter. */
export const softSpot = () =>
  paint((pen) => {
    const spot = pen.createRadialGradient(SIZE / 2, SIZE / 2, 0, SIZE / 2, SIZE / 2, SIZE / 2)
    spot.addColorStop(0, 'rgb(255 255 255 / 1)')
    spot.addColorStop(0.35, 'rgb(255 255 255 / 0.42)')
    spot.addColorStop(1, 'rgb(255 255 255 / 0)')
    pen.clearRect(0, 0, SIZE, SIZE)
    pen.fillStyle = spot
    pen.fillRect(0, 0, SIZE, SIZE)
  }, true)

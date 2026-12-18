import { H, W, line, put, rect } from '../sprite.js'
import type { Character, Px } from '../sprite.js'

// Baekgu, a white Jindo dog. The run is not a flip-book: each leg is two bones whose
// foot follows a stance-and-swing path, while body, head and tail bob along with the
// stride.

const GROUND = 11

const FUR = '#f4f1ea'
const SHADE = '#b9b5ab'
const BELLY = '#dcd8cc'
const BLACK = '#1a1a1a'
const PINK = '#ff7a90'

const TAU = Math.PI * 2
const BONE = 2.2 // length of each leg bone: about half the hip-to-ground gap, so a planted leg is nearly straight
const STRIDE = 2.4 // how far a foot travels either side of its hip
const LIFT = 2.2 // how high a foot rises in the swing

type Leg = { hipDx: number; phase: number; isFront: boolean; isFar: boolean }
// A bound: the front pair lands together, the hind pair follows half a stride later.
const LEGS: readonly Leg[] = [
  { hipDx: -4.6, phase: 0.58, isFront: false, isFar: true },
  { hipDx: 3.8, phase: 0.08, isFront: true, isFar: true },
  { hipDx: -3.6, phase: 0.5, isFront: false, isFar: false },
  { hipDx: 4.6, phase: 0, isFront: true, isFar: false },
]

// One leg: hip to foot with two bones, the knee bending by two-bone IK.
const drawLeg = (g: Px[], leg: Leg, cx: number, hipY: number, p: number) => {
  const q = (((p + leg.phase) % 1) + 1) % 1
  const hipX = cx + leg.hipDx
  let fx: number
  let fy = GROUND
  if (q < 0.5) {
    fx = hipX + STRIDE * (1 - 4 * q) // stance: the ground slides back under the body
  } else {
    const x = q - 0.5
    fx = hipX + STRIDE * (-1 + 4 * x) // swing: lifted and carried forward
    fy = GROUND - LIFT * Math.sin(TAU * x)
  }
  let dx = fx - hipX
  let dy = fy - hipY
  const reach = Math.min(Math.hypot(dx, dy), BONE * 2 - 0.01)
  const d = Math.hypot(dx, dy) || 1
  dx /= d
  dy /= d
  const ex = hipX + dx * reach
  const ey = hipY + dy * reach
  // a planted leg is nearly straight; it bends only as far as the stride needs
  const h = Math.sqrt(Math.max(0, BONE * BONE - (reach / 2) ** 2))
  const bend = leg.isFront ? 1 : -1 // elbows point back, stifles point forward
  const kx = (hipX + ex) / 2 - dy * h * bend
  const ky = (hipY + ey) / 2 + dx * h * bend
  const color = leg.isFar ? SHADE : FUR
  line(g, hipX, hipY, kx, ky, color)
  line(g, kx, ky, ex, ey, color)
  if (!leg.isFar) {
    // the near leg's thigh is two pixels wide, the far ones stay slim and shaded
    line(g, hipX + 1, hipY, kx + 1, ky, color)
  }
  put(g, ex, ey, BELLY) // the paw
  if (!leg.isFar) put(g, ex + 1, ey, BELLY)
}

const drawRun = (g: Px[], p: number, ox: number) => {
  const cx = ox + 8
  // the body rises while the legs are gathered and settles as they reach out
  const bob = -0.9 * Math.abs(Math.sin(TAU * p))
  const by = 5.6 + bob
  const sway = Math.sin(TAU * p * 2)
  const hipY = by + 1.4
  for (const leg of LEGS) if (leg.isFar) drawLeg(g, leg, cx, hipY, p)
  // torso, chest and neck
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const nx = (x - cx) / 5.3
      const ny = (y - by) / 2.2
      if (nx * nx + ny * ny <= 1) put(g, x, y, y >= by + 1.2 ? BELLY : FUR)
    }
  rect(g, cx + 3, by - 2, 3, 4, FUR)
  // head, snout, eye, nose and tongue
  const hx = cx + 5
  const hy = by - 3 + 0.5 * sway
  rect(g, hx, hy, 5, 4, FUR)
  rect(g, hx + 5, hy + 1, 3, 3, BELLY)
  put(g, hx + 7, hy + 1, BLACK)
  put(g, hx + 3, hy + 1, BLACK)
  put(g, hx + 6, hy + 4, PINK)
  // pointed ears, leaning back while running
  const lean = 1
  put(g, hx + 1, hy - 1, FUR)
  put(g, hx + 3, hy - 1, FUR)
  put(g, hx + 1 - lean, hy - 2, FUR)
  put(g, hx + 3 - lean, hy - 2, FUR)
  // the curled tail over the back, flicking with the stride
  const tw = Math.round(sway * 0.8)
  const tail: Array<[number, number]> = [[-5, 0], [-6, -1], [-7, -2], [-7, -3], [-6, -4], [-5, -4], [-4, -3]]
  tail.forEach(([tx, ty], i) => put(g, cx + tx, by + ty + (i >= 3 ? tw : 0), i === 5 ? BELLY : FUR))
  for (const leg of LEGS) if (!leg.isFar) drawLeg(g, leg, cx, hipY, p)
}

// Between turns the dog sits: round haunches on the ground, front legs straight, head
// resting right on the chest so there is no long neck.
const drawSit = (g: Px[], ox: number) => {
  const cx = ox + 10
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const hx = (x - (cx - 1.5)) / 3.9
      const hy = (y - 8.4) / 2.8
      if (hx * hx + hy * hy <= 1) put(g, x, y, y >= 9.9 ? BELLY : FUR)
      const cxn = (x - (cx + 2)) / 2.6
      const cyn = (y - 7.4) / 3.2
      if (cxn * cxn + cyn * cyn <= 1) put(g, x, y, FUR)
    }
  // hind paw laid forward on the ground, and the haunch's shadow
  rect(g, cx - 1, 10, 4, 1, SHADE)
  rect(g, cx, 11, 3, 1, BELLY)
  // straight front legs, the far one shaded
  rect(g, cx + 3, 9, 1, 3, SHADE)
  rect(g, cx + 4, 9, 2, 2, FUR)
  rect(g, cx + 4, 11, 3, 1, BELLY)
  // chest
  rect(g, cx + 4, 7, 2, 2, BELLY)
  // head sits low and close: snout, eye, nose, standing ears
  const hx = cx + 2
  const hy = 3
  rect(g, hx, hy, 5, 4, FUR)
  rect(g, hx + 5, hy + 1, 3, 3, BELLY)
  put(g, hx + 7, hy + 1, BLACK)
  put(g, hx + 3, hy + 1, BLACK)
  put(g, hx + 1, hy - 1, FUR)
  put(g, hx + 3, hy - 1, FUR)
  put(g, hx + 1, hy - 2, FUR)
  put(g, hx + 3, hy - 2, FUR)
  // the tail curls up behind, clear of the haunch so its loop shows
  const tail: Array<[number, number]> = [[-6, 11], [-7, 10], [-8, 9], [-8, 8], [-7, 7], [-6, 7], [-6, 8]]
  tail.forEach(([tx, ty], i) => put(g, cx + tx, ty, i === 5 ? BELLY : FUR))
}

export const jindo: Character = {
  run: (g, phase) => drawRun(g, phase, 2),
  sit: g => drawSit(g, 2),
}

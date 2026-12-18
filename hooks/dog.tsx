import type { ClientSurface } from 'claude-code'

// A white Jindo dog in half-block pixel art: 2 pixel rows per terminal row.
// 24 cells wide, 6 rows tall (12 px). The run is not a flip-book: each leg is two
// bones whose foot follows a stance-and-swing path, while body, head and tail
// bob along with the stride.

const W = 24
const H = 12
const GROUND = 11
const TICK_MS = 40
const WINDOW_TICKS = 38 // token rate measured over about 1.5 s
const BASE_STRIDES = 1.2 // strides per second with no tokens streaming (a trot)
const TOKENS_PER_STRIDE = 60 // each 60 tokens/s adds one stride per second
const MAX_STRIDES = 4.5

const FUR = '#f4f1ea'
const SHADE = '#b9b5ab'
const BELLY = '#dcd8cc'
const BLACK = '#1a1a1a'
const PINK = '#ff7a90'
const STREAK = '#8f8f8f'

type Px = string | null
type State = { phase: number; seen: number; history: readonly number[]; t: number }
type Props = { tokens?: number; idle?: boolean }

const grid = (): Px[] => new Array<Px>(W * H).fill(null)
const put = (g: Px[], x: number, y: number, c: Px) => {
  x = Math.round(x)
  y = Math.round(y)
  if (x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = c
}
const rect = (g: Px[], x: number, y: number, w: number, h: number, c: Px) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c)
}
const line = (g: Px[], x0: number, y0: number, x1: number, y1: number, c: Px) => {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2))
  for (let i = 0; i <= steps; i++) put(g, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c)
}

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

type Run = { text: string; color?: string; backgroundColor?: string }

// Packs the grid into rows of equal-looking runs of ▀ ▄ half blocks.
const toRows = (g: Px[]): Run[][] => {
  const rows: Run[][] = []
  for (let cy = 0; cy < H / 2; cy++) {
    const row: Run[] = []
    for (let x = 0; x < W; x++) {
      const top = g[cy * 2 * W + x]
      const bot = g[(cy * 2 + 1) * W + x]
      let cell: Run
      if (top && bot) cell = top === bot ? { text: '█', color: top } : { text: '▀', color: top, backgroundColor: bot }
      else if (top) cell = { text: '▀', color: top }
      else if (bot) cell = { text: '▄', color: bot }
      else cell = { text: ' ' }
      const last = row[row.length - 1]
      if (last && last.color === cell.color && last.backgroundColor === cell.backgroundColor) last.text += cell.text
      else row.push(cell)
    }
    rows.push(row)
  }
  return rows
}

// Latest total from props; the frame clock reads it.
let latestTokens = 0

const stridesFor = (history: readonly number[]): number => {
  const seconds = (history.length * TICK_MS) / 1000
  const perSecond = seconds > 0 ? history.reduce((a, b) => a + b, 0) / seconds : 0
  return Math.min(MAX_STRIDES, BASE_STRIDES + perSecond / TOKENS_PER_STRIDE)
}

const advance = (s: State): State => {
  const delta = Math.max(0, latestTokens - s.seen)
  const history = [...s.history, delta].slice(-WINDOW_TICKS)
  const phase = (s.phase + (stridesFor(history) * TICK_MS) / 1000) % 1
  return { phase, seen: latestTokens, history, t: s.t + 1 }
}

export default function Dog(props: Props, surface: ClientSurface<State>) {
  const { Box, Text } = surface.elements
  const isIdle = props.idle === true
  if (!isIdle) {
    latestTokens = props.tokens ?? 0
    if (surface.state === undefined) {
      surface.setState({ phase: 0, seen: latestTokens, history: [], t: 0 })
      // Runs on when the terminal loses the focus (a click on another window);
      // only the viewer's reduce-motion setting stops it.
      surface.every(TICK_MS, () => {
        const s = surface.state
        if (!s || surface.isMotionReduced) return
        surface.setState(advance(s))
      })
    }
  }
  const s = surface.state ?? { phase: 0, seen: 0, history: [], t: 0 }
  const strides = isIdle ? 0 : stridesFor(s.history)
  const g = grid()
  // speed streaks trail behind the dog once it really runs
  if (strides > 2.8) {
    const n = strides > 3.8 ? 3 : 2
    for (let i = 0; i < n; i++) line(g, 0, 3 + i * 3, 1 + ((s.t + i * 2) % 2), 3 + i * 3, STREAK)
  }
  if (isIdle) drawSit(g, 2)
  else drawRun(g, s.phase, 2)
  const rows = toRows(g)

  return (
    <Box flexDirection="column" marginRight={2}>
      {rows.map(row => (
        <Box flexDirection="row">
          {row.map(run => (
            <Text color={run.color} backgroundColor={run.backgroundColor}>
              {run.text}
            </Text>
          ))}
        </Box>
      ))}
    </Box>
  )
}

import type { ClientSurface } from 'claude-code'
import { grid, line, toRows } from './sprite.js'
import type { Character } from './sprite.js'
import { catday } from './characters/catday.js'
import { jindo } from './characters/jindo.js'

// The pet beside the spinner and above the prompt. The character is the plugin's
// `character` option; speed, the frame clock and the speed streaks are the same for all.

// Each name is one of the `character` option's values in .claude-plugin/plugin.json.
const CHARACTERS: Readonly<Record<string, Character>> = { jindo, catday }

const TICK_MS = 40
const WINDOW_TICKS = 38 // token rate measured over about 1.5 s
const BASE_STRIDES = 1.2 // strides per second with no tokens streaming (a trot)
const TOKENS_PER_STRIDE = 60 // each 60 tokens/s adds one stride per second
const MAX_STRIDES = 4.5

const STREAK = '#8f8f8f'

type State = { phase: number; seen: number; history: readonly number[]; t: number }
type Props = { tokens?: number; idle?: boolean; character?: string }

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

export default function Pet(props: Props, surface: ClientSurface<State>) {
  const { Box, Text } = surface.elements
  const isIdle = props.idle === true
  const character = CHARACTERS[props.character ?? 'jindo'] ?? jindo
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
  // speed streaks trail behind the pet once it really runs
  if (strides > 2.8) {
    const n = strides > 3.8 ? 3 : 2
    for (let i = 0; i < n; i++) line(g, 0, 3 + i * 3, 1 + ((s.t + i * 2) % 2), 3 + i * 3, STREAK)
  }
  if (isIdle) character.sit(g)
  else character.run(g, s.phase)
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

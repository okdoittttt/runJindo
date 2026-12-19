import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

// Streamed characters stand in for tokens: about 4 characters to a token.
const CHARS_PER_TOKEN = 4
// Write the running total at most once per this many characters (limits redraws).
const WRITE_EVERY_CHARS = 40

const tokens = atom({ plugin: 'runjindo', key: 'tokens' } as const, 0)
const isWorking = atom({ plugin: 'runjindo', key: 'isWorking' } as const, false)

export const register: Register = (on, options) => {
  // Who runs and rests: the `character` option, picked in /config. A change reloads this module.
  const character = typeof options.character === 'string' ? options.character : 'jindo'

  // The running pet lives on the spinner; between turns a resting pet stays above the prompt.
  on('turn.start', async ($, e, next) => {
    await update($, isWorking, () => true)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    await update($, isWorking, () => false)

    return next(e)
  })

  on('turn.abort', async $ => {
    await update($, isWorking, () => false)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'terminal' || e.props.hasSurvey || (await read($, isWorking))) return next(e)
    const { Box, Client } = $.ui.resolve(e)

    return (
      <Box flexDirection="row">
        <Client key="runjindo-rest" module="./pet.tsx" props={{ idle: true, character }} />
      </Box>
    )
  })

  on('turn.step', async function* ($, e, next) {
    const stream = next(e)
    let pending = 0
    for await (const chunk of stream) {
      if (chunk.kind === 'text' || chunk.kind === 'thinking') pending += chunk.text.length
      else if (chunk.kind === 'input') pending += chunk.json.length
      if (pending >= WRITE_EVERY_CHARS) {
        const add = pending / CHARS_PER_TOKEN
        pending = 0
        await update($, tokens, n => n + add)
      }
      yield chunk
    }
    if (pending > 0) {
      const add = pending / CHARS_PER_TOKEN
      await update($, tokens, n => n + add)
    }
    return await stream.result
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    const line = await next(e)
    if (e.surface !== 'terminal') return line
    const { Box, Client } = $.ui.resolve(e)
    const total = await read($, tokens)

    return (
      <Box flexDirection="row">
        <Client key="runjindo" module="./pet.tsx" props={{ tokens: total, character }} />
        {line}
      </Box>
    )
  })
}

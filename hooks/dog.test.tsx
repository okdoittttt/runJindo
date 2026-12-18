import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import type { RenderNode } from 'claude-code'

type Engine = Parameters<TestBody>[0]
type On = Parameters<TestBody>[1]

// The drawing as plain text, one line per terminal row, so a failure shows the dog itself.
const textOf = (node: RenderNode): string =>
  typeof node === 'string' ? node : 'children' in node && node.children ? node.children.map(textOf).join('') : ''

const SPINNER = {
  plugin: 'runjindo',
  component: 'Spinner',
  requestId: 'spinner',
  surface: 'terminal',
  props: { word: 'Pondering', message: null, suffix: '…', mode: 'responding' },
} as const

// Mounts the spinner with the running dog beside it; frame() reads the dog's current drawing.
const mountDog = async ($: Engine, on: On) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>spinner line</Text>
  })
  const ui = await $.ui.mount({ ...SPINNER })
  const frame = async () => {
    const dog = await ui.drawn({ in: 'runjindo' })

    return '\n' + ('children' in dog && dog.children ? dog.children.map(textOf).join('\n') : '')
  }

  return { ui, frame }
}

test('the dog runs while the terminal has the focus', async ($, on) => {
  const { ui, frame } = await mountDog($, on)
  const before = await frame()
  await ui.advance(200)
  expect(await frame()).not.toBe(before)
  await ui.unmount()
})

test('the dog keeps running after the terminal loses the focus', async ($, on) => {
  const { ui, frame } = await mountDog($, on)
  await ui.setWindowFocused(false)
  const before = await frame()
  await ui.advance(200)
  expect(await frame()).not.toBe(before)
  await ui.unmount()
})

test('the dog rests while reduced motion is on', async ($, on) => {
  const { ui, frame } = await mountDog($, on)
  await ui.setMotionReduced(true)
  const before = await frame()
  await ui.advance(200)
  expect(await frame()).toBe(before)
  await ui.unmount()
})

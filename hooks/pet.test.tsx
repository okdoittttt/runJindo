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

const BAND = {
  plugin: 'runjindo',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  surface: 'terminal',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

// A color only Catday has: its gray fur.
const CAT_GRAY = '#79726d'

test('the Jindo runs when no character is picked', async ($, on) => {
  const { ui } = await mountDog($, on)
  expect(JSON.stringify(await ui.drawn({ in: 'runjindo' }))).not.toContain(CAT_GRAY)
  await ui.unmount()
})

test('Catday runs beside the spinner when picked', { options: { character: 'catday' } }, async ($, on) => {
  const { ui, frame } = await mountDog($, on)
  expect(JSON.stringify(await ui.drawn({ in: 'runjindo' }))).toContain(CAT_GRAY)
  const before = await frame()
  await ui.advance(200)
  expect(await frame()).not.toBe(before)
  await ui.unmount()
})

test('Catday rests above the prompt when picked', { options: { character: 'catday' } }, async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
  const ui = await $.ui.mount({ ...BAND })
  expect(JSON.stringify(await ui.drawn({ in: 'runjindo-rest' }))).toContain(CAT_GRAY)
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

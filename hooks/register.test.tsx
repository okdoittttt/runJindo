import { expect, test } from 'claude-code/testing'

const SPINNER = {
  plugin: 'runjindo',
  component: 'Spinner',
  requestId: 'spinner',
  surface: 'terminal',
  props: { word: 'Pondering', message: null, suffix: '…' },
} as const

test('the dog runs beside the spinner on the terminal', async ($, on) => {
  on('state.get', () => ({ value: { value: 120, version: 1 } }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>spinner line</Text>
  })

  const ui = await $.ui.mount({ ...SPINNER })
  const client = await ui.find({ type: 'Client' })
  expect(client).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /spinner line/ })).toBeTruthy()
  await ui.unmount()
})

test('other surfaces keep the plain spinner', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>spinner line</Text>
  })

  const ui = await $.ui.mount({ ...SPINNER, surface: 'desktop' })
  expect(await ui.find({ type: 'Client' })).toBeFalsy()
  await ui.unmount()
})

const BAND = {
  plugin: 'runjindo',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  surface: 'terminal',
  props: { hasSurvey: false },
} as const

test('a resting dog stands above the prompt between turns', async ($, on) => {
  on('state.get', () => ({ value: { value: false, version: 1 } }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({ ...BAND })
  expect(await ui.find({ type: 'Client' })).toBeTruthy()
  await ui.unmount()
})

test('no resting dog while a turn runs', async ($, on) => {
  on('state.get', () => ({ value: { value: true, version: 1 } }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({ ...BAND })
  expect(await ui.find({ type: 'Client' })).toBeFalsy()
  await ui.unmount()
})

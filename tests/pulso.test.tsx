import { expect, test } from 'claude-code/testing'

const FRANJA = {
  plugin: 'pulso-trabajando',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: true,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

test('mientras trabaja, sobre la caja de texto va solo la línea, sin texto', async $ => {
  const franja = await $.ui.mount({ ...FRANJA, surface: 'desktop' })

  expect(await franja.find({ type: 'Svg' })).toBeDefined()
  expect(await franja.find({ type: 'Text' })).toBeUndefined()
  await franja.unmount()
})

test('en espera y sin tareas, no dibuja nada', async $ => {
  const franja = await $.ui.mount({ ...FRANJA, surface: 'desktop', props: { ...FRANJA.props, isWorking: false } })

  expect(await franja.find({ type: 'Svg' })).toBeUndefined()
  await franja.unmount()
})

test('con tareas en segundo plano, el punto y cuántas son', async ($, on) => {
  on('state.get', (_, e) =>
    e.key === 'segundoPlano'
      ? { value: { value: { cantidad: 2, tipos: ['shell', 'subagent'] }, version: 1 } }
      : { value: { value: undefined, version: 0 } },
  )

  const franja = await $.ui.mount({ ...FRANJA, surface: 'desktop', props: { ...FRANJA.props, isWorking: false } })

  expect((await franja.find({ type: 'Text', text: /segundo plano/ }))?.text).toBe(
    '2 tareas en segundo plano · comando, subagente',
  )
  await franja.unmount()
})

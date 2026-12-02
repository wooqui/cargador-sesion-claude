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

const VIGILANCIA = {
  type: 'monitor',
  status: 'running',
  description: 'live updates for artifact https://claude.ai/artifact/ArtefactoDeEjemplo01 (re-armed on session resume)',
}

test('con tareas en segundo plano, el punto cuenta solo el trabajo real', async ($, on) => {
  on('state.get', (_, e) =>
    e.key === 'segundoPlano'
      ? {
          value: {
            value: {
              shape: 'tareas-2',
              value: [
                VIGILANCIA,
                { type: 'shell', status: 'running', description: 'Render v2' },
                { type: 'subagent', status: 'running', description: 'Revisar piezas' },
              ],
            },
            version: 1,
          },
        }
      : { value: { value: undefined, version: 0 } },
  )

  const franja = await $.ui.mount({ ...FRANJA, surface: 'desktop', props: { ...FRANJA.props, isWorking: false } })

  expect((await franja.find({ type: 'Text', text: /segundo plano/ }))?.text).toBe(
    '2 tareas en segundo plano · comando, subagente',
  )
  await franja.unmount()
})

test('si solo hay vigilancias de artefactos, no hay punto', async ($, on) => {
  on('state.get', (_, e) =>
    e.key === 'segundoPlano'
      ? { value: { value: { shape: 'tareas-2', value: [VIGILANCIA, VIGILANCIA, VIGILANCIA, VIGILANCIA] }, version: 1 } }
      : { value: { value: undefined, version: 0 } },
  )

  const franja = await $.ui.mount({ ...FRANJA, surface: 'desktop', props: { ...FRANJA.props, isWorking: false } })

  expect(await franja.find({ type: 'Text' })).toBeUndefined()
  await franja.unmount()
})

test('el conteo que guardó una versión anterior se descarta al recargar', async ($, on) => {
  // Lo que guardaba la 0.6.2: un conteo ya hecho, sin etiqueta de forma.
  on('state.get', (_, e) =>
    e.key === 'segundoPlano'
      ? { value: { value: { cantidad: 4, tipos: ['monitor', 'monitor', 'monitor', 'monitor'] }, version: 3 } }
      : { value: { value: undefined, version: 0 } },
  )

  const franja = await $.ui.mount({ ...FRANJA, surface: 'desktop', props: { ...FRANJA.props, isWorking: false } })

  expect(await franja.find({ type: 'Text' })).toBeUndefined()
  await franja.unmount()
})

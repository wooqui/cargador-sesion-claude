import { expect, test } from 'claude-code/testing'

import { esTrabajoReal } from '../hooks/tareas'

test('las vigilancias de artefactos no cuentan como trabajo', () => {
  const vigilancia = {
    type: 'monitor',
    status: 'running',
    description:
      'live updates for artifact https://claude.ai/artifact/ArtefactoDeEjemplo01 (re-armed on session resume)',
  }

  expect(esTrabajoReal(vigilancia)).toBe(false)
  expect(esTrabajoReal({ ...vigilancia, description: 'Watching https://claude.ai/code/artifact/abc' })).toBe(false)
})

test('los comandos, subagentes y monitores en curso sí cuentan', () => {
  expect(esTrabajoReal({ type: 'shell', status: 'running', description: 'Poll the build until it finishes' })).toBe(true)
  expect(esTrabajoReal({ type: 'subagent', status: 'pending', description: 'Review the change' })).toBe(true)
  expect(esTrabajoReal({ type: 'monitor', status: 'running', description: 'errors in deploy.log' })).toBe(true)
})

test('lo que ya terminó no cuenta', () => {
  expect(esTrabajoReal({ type: 'shell', status: 'completed', description: 'Render v2' })).toBe(false)
  expect(esTrabajoReal({ type: 'shell', status: 'failed', description: 'Render v2' })).toBe(false)
})

import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { PulsoTarea } from '../types'

import { esTrabajoReal } from './tareas'

// Dos señales para ver desde lejos si Claude está trabajando, sin tocar el
// cargador propio de Claude (los puntitos con «Trabajando…» se quedan igual):
// 1. Mientras corre un turno, una línea láser de neón líquida ondula de lado a
//    lado sobre la caja de texto. Solo la línea, sin texto ni recuadro.
// 2. Si ya respondió pero queda trabajo en segundo plano, un punto que respira
//    en ese mismo sitio, alineado a la derecha.
//
// Movimiento lento y sin destellos. Con movimiento reducido, la línea queda quieta.

const PANEL_ANTERIOR = 'pulso'

// La forma va con etiqueta: lo que guardó una versión anterior (un conteo ya
// hecho) se descarta al recargar, en vez de seguir mostrándose.
const segundoPlano = atom({ plugin: 'pulso-trabajando', key: 'segundoPlano' } as const, [] as PulsoTarea[], {
  shape: 'tareas-2',
})

// ---------- La línea láser de neón ----------

type Punto = { x: number; y: number }

const ANCHO = 1600
const ALTO = 56
const PASOS = 40
const CUADROS = 12
const f1 = (n: number): string => (Math.round(n * 10) / 10).toString()

// `t` va de 0 a 1 y cierra el ciclo sin salto. La onda corre a lo largo de la
// línea y un bulto de energía va y viene de un lado al otro, como una voz; los
// extremos se afinan, pero la línea llega de lado a lado.
function ondaEn(t: number, amplitud: number, largo: number, fase: number): Punto[] {
  const vuelta = 2 * Math.PI * t
  const fuerza = amplitud * (0.6 + 0.4 * Math.sin(vuelta + fase))
  const centro = ANCHO / 2 + 0.32 * ANCHO * Math.sin(vuelta + fase / 2)
  const puntos: Punto[] = []

  for (let i = 0; i <= PASOS; i++) {
    const x = (ANCHO * i) / PASOS
    const afinado = Math.sin((Math.PI * x) / ANCHO) ** 0.8
    const bulto = Math.exp(-(((x - centro) / (0.22 * ANCHO)) ** 2))
    const envolvente = afinado * (0.45 + 0.85 * bulto)

    puntos.push({ x, y: ALTO / 2 + fuerza * envolvente * Math.sin((2 * Math.PI * x) / largo - vuelta + fase) })
  }

  return puntos
}

// Curva abierta y suave que pasa por todos los puntos (Catmull-Rom en Bézier).
function curva(p: Punto[]): string {
  const n = p.length
  const en = (i: number): Punto => p[Math.min(n - 1, Math.max(0, i))] as Punto
  let d = `M${f1(en(0).x)} ${f1(en(0).y)}`

  for (let i = 0; i < n - 1; i++) {
    const p0 = en(i - 1)
    const p1 = en(i)
    const p2 = en(i + 1)
    const p3 = en(i + 2)

    d +=
      `C${f1(p1.x + (p2.x - p0.x) / 6)} ${f1(p1.y + (p2.y - p0.y) / 6)} ` +
      `${f1(p2.x - (p3.x - p1.x) / 6)} ${f1(p2.y - (p3.y - p1.y) / 6)} ` +
      `${f1(p2.x)} ${f1(p2.y)}`
  }

  return d
}

function hebra(amplitud: number, largo: number, fase: number, segundos: number, atributos: string): string {
  const formas = Array.from({ length: CUADROS + 1 }, (_, i) => curva(ondaEn(i / CUADROS, amplitud, largo, fase)))

  return (
    `<path d="${formas[0]}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${atributos}>` +
    `<animate attributeName="d" dur="${segundos}s" repeatCount="indefinite" values="${formas.join(';')}"/>` +
    `</path>`
  )
}

// Se dibuja como imagen y sin medidas fijas: así toma todo el ancho de la caja de
// texto y su alto sale de la proporción (unos 26 px en una ventana normal). Con
// medidas fijas en modo interactivo, la app la dejaba en 300 × 150 px.
const LINEA = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO}" height="${ALTO}">
<defs>
<filter id="neon" x="-2%" y="-80%" width="104%" height="260%">
<feGaussianBlur in="SourceGraphic" stdDeviation="5" result="halo"/>
<feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="cerca"/>
<feMerge><feMergeNode in="halo"/><feMergeNode in="halo"/><feMergeNode in="cerca"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
</defs>
<style>
.respira { animation: respira 2.4s ease-in-out infinite; }
@keyframes respira { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } }
</style>
<g class="respira" filter="url(#neon)">
${hebra(13, 300, 2.1, 2.6, 'stroke="#b5482a" stroke-width="3.5" opacity="0.75"')}
${hebra(15, 230, 1.0, 2.0, 'stroke="#d97757" stroke-width="4.5" opacity="0.9"')}
${hebra(17, 170, 0, 1.6, 'stroke="#ff7f45" stroke-width="5"')}
${hebra(17, 170, 0, 1.6, 'stroke="#ffc09e" stroke-width="1.4" opacity="0.85"')}
</g>
</svg>`

// ---------- El punto de segundo plano ----------

const PUNTO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
<defs>
<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffb38f" stop-opacity="0.9"/><stop offset="0.45" stop-color="#d97757" stop-opacity="0.45"/><stop offset="1" stop-color="#d97757" stop-opacity="0"/></radialGradient>
</defs>
<style>
.halo { transform-box: fill-box; transform-origin: center; animation: late 2s ease-in-out infinite; }
@keyframes late { 0%, 100% { opacity: 0.45; transform: scale(0.7); } 50% { opacity: 1; transform: scale(1.1); } }
</style>
<circle class="halo" cx="20" cy="20" r="19" fill="url(#halo)" opacity="0.8"/>
<circle cx="20" cy="20" r="5" fill="#ffe9dc"/>
</svg>`

const NOMBRE_TIPO: Record<string, string> = {
  shell: 'comando',
  subagent: 'subagente',
  monitor: 'monitor',
  workflow: 'flujo',
}

function describirSegundoPlano(tareas: PulsoTarea[]): string {
  const cantidad = tareas.length
  const unicos = [...new Set(tareas.map(t => NOMBRE_TIPO[t.type] ?? t.type))]
  const base = `${cantidad === 1 ? '1 tarea' : `${cantidad} tareas`} en segundo plano`

  return unicos.length > 0 ? `${base} · ${unicos.join(', ')}` : base
}

// El naranja de Claude, para el texto del punto de segundo plano, y el fondo del
// chat de la app en modo oscuro (medido en pantalla).
const NARANJA = '#e8875f'
const FONDO_CHAT = '#191919'

export const register: Register = on => {
  // Limpieza de la versión anterior: si quedó abierto su panel lateral, se cierra.
  on('session.start', async ($, e, next) => {
    try {
      if ((await $.ui.panes()).some(panel => panel.id === PANEL_ANTERIOR)) {
        await $.ui.close({ id: PANEL_ANTERIOR })
      }
      await $.store.delete('panelCerrado')
    } catch {
      // Nada que limpiar.
    }

    return next(e)
  })

  // Al terminar cada respuesta, el motor dice qué trabajo sigue en curso.
  on('classic.Stop', async ($, e, next) => {
    // Se guarda todo lo que reporta la app; el filtro se aplica al dibujar.
    const tareas = (e.background_tasks ?? []).map(t => ({ type: t.type, status: t.status, description: t.description }))

    await update($, segundoPlano, () => tareas)

    return next(e)
  }).catch(($, e, next) => next(e))

  // Sobre la caja de texto: la línea mientras trabaja; el punto si queda trabajo
  // en segundo plano; nada si está en espera.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }

    const elementos = $.ui.resolve(e)

    if (e.props.isWorking) {
      // En la terminal no hay dibujos; ahí basta su propio cargador.
      if (!('Svg' in elementos)) {
        return next(e)
      }

      const { Box, Svg } = elementos

      // La app pone la franja dentro de un relleno gris (8 px a los lados, unos
      // 10 px arriba y abajo) y deja que el dibujo del mod se extienda sobre él.
      // Una caja del color del fondo del chat, con márgenes negativos (1 unidad
      // horizontal = 1 carácter; 1 vertical = media línea, unos 10 px) y el mismo
      // relleno positivo, tapa ese gris y deja la línea donde estaba. Todo en el
      // flujo normal: una capa superpuesta (v0.6.0) hizo que no se dibujara nada.
      // La app anula los márgenes verticales de una caja que va sola, por eso la
      // raíz lleva un segundo hijo vacío.
      return (
        <Box flexDirection="column" width="100%">
          <Box marginX={-2} paddingX={2} marginY={-1} paddingY={1} backgroundColor={FONDO_CHAT}>
            <Svg source={LINEA} alt="Línea láser de neón: Claude está trabajando" />
          </Box>
          <Box />
        </Box>
      )
    }

    // Solo el trabajo real: fuera las vigilancias de artefactos (ver tareas.ts).
    const pendiente = (await read($, segundoPlano)).filter(esTrabajoReal)

    if (pendiente.length === 0) {
      return next(e)
    }

    const texto = describirSegundoPlano(pendiente)

    if (!('Svg' in elementos)) {
      const { Box, Text } = elementos

      return (
        <Box flexDirection="row" justifyContent="flex-end">
          <Text color={NARANJA}>● {texto}</Text>
        </Box>
      )
    }

    const { Box, Svg, Text } = elementos

    return (
      <Box flexDirection="row" justifyContent="flex-end" alignItems="center" gap={1}>
        <Svg source={PUNTO} alt="Punto que respira: hay trabajo en segundo plano" width={22} height={22} isInteractive />
        <Text size="footnote" color={NARANJA}>
          {texto}
        </Text>
      </Box>
    )
  })
}

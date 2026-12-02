// Qué cuenta como trabajo en segundo plano para el punto de la franja.
//
// La app también registra como tareas en segundo plano las vigilancias de los
// artefactos publicados en la sesión (tipo «monitor», descripción «live updates
// for artifact https://claude.ai/artifact/…»). Escuchan comentarios y versiones
// nuevas, nunca terminan y se rearman cada vez que se reanuda la sesión: no son
// trabajo, así que no cuentan.

export type TareaDeFondo = {
  type: string
  status: string
  description: string
}

const VIGILANCIA_DE_ARTEFACTO = /live updates for artifact|claude\.ai\/(code\/)?artifact\//i

export function esTrabajoReal(tarea: TareaDeFondo): boolean {
  if (VIGILANCIA_DE_ARTEFACTO.test(tarea.description)) {
    return false
  }

  return tarea.status === 'running' || tarea.status === 'pending'
}

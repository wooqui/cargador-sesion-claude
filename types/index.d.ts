/** Una tarea en segundo plano tal como la reporta la app al terminar una respuesta. */
export type PulsoTarea = {
  /** shell, subagent, monitor, workflow... */
  type: string
  /** running, pending, completed... */
  status: string
  description: string
}

declare module 'claude-code' {
  interface PluginState {
    'pulso-trabajando': {
      /**
       * Todas las tareas que reportó la app en el último fin de respuesta, sin
       * filtrar: el filtro se aplica al dibujar, así un cambio de filtro vale
       * también para lo ya guardado. Con forma versionada: lo que guardó una
       * versión anterior se descarta al recargar.
       */
      segundoPlano: Shaped<PulsoTarea[]>
    }
  }
}

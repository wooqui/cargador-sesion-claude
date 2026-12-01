export type PulsoSegundoPlano = {
  /** Tareas en curso que quedaron trabajando después de la respuesta. */
  cantidad: number
  /** Tipo de cada una, tal como lo da el motor (shell, subagent, monitor...). */
  tipos: string[]
}

declare module 'claude-code' {
  interface PluginState {
    'pulso-trabajando': {
      segundoPlano: PulsoSegundoPlano
    }
  }
}

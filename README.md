# Cargador de sesión para Claude Code

Una animación de carga grande para la app de escritorio de Claude Code. Mientras Claude trabaja, una línea láser naranja ondula de lado a lado encima de la caja de texto. Así se ve desde lejos si la sesión sigue activa, cosa que el cargador pequeño de la app no deja ver.

![Vista previa: la línea láser naranja sobre la caja de texto](assets/vista-previa.png)

## Qué hace

- **Mientras Claude trabaja** (pensando, escribiendo o ejecutando comandos), aparece una línea de neón en el naranja de Claude que va de lado a lado sobre la caja de texto. Son tres hebras de luz que ondulan como líquido, con un bulto de energía que va y viene de un lado al otro. Al terminar el turno, desaparece.
- **El cargador propio de Claude se queda igual:** los puntitos con el texto de lo que está haciendo siguen arriba.
- **Si Claude ya respondió pero queda trabajo en segundo plano** (comandos, subagentes, monitores), en el mismo sitio aparece un punto naranja que respira con «N tareas en segundo plano».

## Instalar

En una sesión de Claude Code en la terminal:

```
/plugin install pulso-trabajando --marketplace wooqui/cargador-sesion-claude
```

Desde una consola:

```
claude plugin install pulso-trabajando --marketplace wooqui/cargador-sesion-claude
```

En la app de escritorio, donde `/plugin` no funciona: pulsa **+** junto a la caja de texto, luego **Plugins** y **Add marketplace** con `wooqui/cargador-sesion-claude`. Después, **Add plugin**.

Cuando pregunte si quieres agregar el catálogo, responde `y`, y elige el ámbito de usuario para que salga en todas tus sesiones.

## Ajustarlo

- **Colores y movimiento:** en `hooks/register.tsx`, cada llamada a `hebra(...)` es una hebra de luz: amplitud, largo de onda, fase, segundos por vuelta y color.
- **Fondo:** la app pone la franja de encima de la caja de texto sobre un fondo gris propio. El plugin lo tapa con el color del fondo del chat en modo oscuro (`FONDO_CHAT`, `#191919`). Si usas el modo claro o tu app tiene otro fondo, cambia ese valor.
- Después de editar, escribe `/reload-plugins` en la sesión. Las sesiones nuevas lo cargan solas.

## Comprobarlo

Desde la carpeta del plugin:

```
claude plugin validate .
claude plugin test .
```

## Límites de la app

- Está pensado para la app de escritorio en modo oscuro. En la terminal no dibuja la línea y deja el cargador de siempre.
- La franja tapa el gris de la app con márgenes negativos dentro del flujo normal. No uses capas superpuestas (`position="absolute"`): con ellas la app no dibuja la fila.
- La app no muestra fondos de ventana puestos por un plugin, y a la fila del cargador solo le da una línea de alto. Por eso la animación va encima de la caja de texto.
- El punto de segundo plano se actualiza cada vez que Claude termina una respuesta. Solo cuenta trabajo real (comandos, subagentes, monitores). La app también registra como tareas las vigilancias de los artefactos publicados en la sesión («live updates for artifact…»); esas nunca terminan, así que el punto no las cuenta.
- El movimiento es lento y sin destellos. Con movimiento reducido, la línea queda quieta.

## Quitarlo

```
claude plugin uninstall pulso-trabajando@cargador-sesion-claude
```

## Licencia

MIT. Úsalo, cámbialo y compártelo libremente; el texto completo está en [LICENSE](LICENSE).

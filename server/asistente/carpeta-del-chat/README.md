# carpeta-del-chat (bridge)

La carpeta en la que corre un chat: `modes/<modo>` en el rincón de su base o, sin base, en el workspace. Se prepara cada vez que se pide:

- Sus instrucciones (`AGENTS.md`), que dicen cómo se usa el conocimiento en ese modo, se copian de la plantilla si no están. Si están, se quedan como estén (puede haberlas retocado alguien), con el nombre del servidor MCP al día.
- Un enlace `skills` a las de su base, para que las rutas de la paleta valgan. Si lleva a otro sitio, se cambia.

Si algo no se puede preparar, se avisa en el registro y se da la carpeta como haya quedado.

Está fuera del código de SIA para que Copilot no lo tome por el proyecto del chat.

## Cómo se invoca

`crearCarpetaDelChat({ rinconDe, skillsDe, plantillas, renombrar })` → `(modo, base)`, desde `server/index.js`, con [rincon-de-la-base](../rincon-de-la-base/), dónde están las skills de una base, las plantillas de los modos (`workspace/modes`) y [renombrar-servidor](../renombrar-servidor/). La usa [lanzar-chat](../lanzar-chat/), por la composición.

## De qué depende

- El disco.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-carpetas.js` (`carpetaTemporal`).

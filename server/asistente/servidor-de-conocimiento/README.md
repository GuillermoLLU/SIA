# servidor-de-conocimiento (bridge)

El servidor MCP `knowledge` que Copilot lanza en un chat: `{ knowledge: { command, args, env } }`, o `null` sin base, y el chat va sin conocimiento. Su nombre es el que sale en el chat cada vez que busca o guarda.

La conexión va en su entorno, nunca por la conversación: los proyectos elegidos para el chat, la URL de la base, su clave publicable y los tokens de los proyectos. `ELECTRON_RUN_AS_NODE` hace que el ejecutable de la app actúe como Node.

## Cómo se invoca

`crearServidorDeConocimiento({ execPath, servidor })` → `(proyectos, base)`, desde `server/index.js`, con el ejecutable de este proceso y `mcp/index.js`. La usa [lanzar-chat](../lanzar-chat/), por la composición.

## De qué depende

- Compartido global: `shared/credentials.js` (`headerValue`).

Lo que el servidor hace con ese entorno está en [mcp/conocimiento](../../../mcp/conocimiento/). El nombre del servidor (`constantes.js`) está también en [renombrar-servidor](../renombrar-servidor/): solo lo usan las dos.

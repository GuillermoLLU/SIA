# listar-contextos (MCP)

`list_contexts`: los contextos de los proyectos del chat, por id, `[{ id, name, description, project_id }]`. Sin base o sin proyectos lo dice; si la base falla, un error con su motivo.

## Cómo se invoca

`crearListarContextos({ base, proyectos })` → `{ nombre, definicion, hacer }`, que `mcp/index.js` registra en el servidor.

## De qué depende

- La base de conocimiento (tabla `contexts`).
- Compartido de conocimiento: `con-acceso.js` y `respuestas.js`; y, solo en las pruebas, `pruebas/ayudantes.js`, `pruebas/ayudantes-e2e.js` y `pruebas/constantes.js`.

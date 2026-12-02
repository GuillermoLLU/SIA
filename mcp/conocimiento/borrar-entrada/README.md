# borrar-entrada (MCP)

`delete_entry`: borra una entrada (`entry_id`) de un contexto del chat, primero sus trozos y después ella. No se puede deshacer: su descripción prohíbe llamarla sin que la persona haya confirmado esa entrada.

| Qué pasa | Qué responde |
|---|---|
| Se borra | `{ ok, deleted_entry_id }` |
| La entrada no existe, no es del chat o no se puede leer | Un error; no borra nada |
| La base no da los contextos | Un error con su motivo; no borra nada |
| La base no deja borrar los trozos o la entrada | Un error con su motivo |
| El chat no tiene base o proyectos | Que no hay base o acceso |

## Cómo se invoca

`crearBorrarEntrada({ base, proyectos, contextosPermitidos })` → `{ nombre, definicion, hacer }`, que `mcp/index.js` registra en el servidor.

## De qué depende

- La base de conocimiento (tablas `contexts`, `context_entries` y `context_chunks`).
- Compartido de conocimiento: `con-acceso.js`, `respuestas.js`, la forma de un id (`constantes.js`) y los contextos permitidos, que le pasa la composición; y, solo en las pruebas, `pruebas/ayudantes.js`, `pruebas/ayudantes-e2e.js` y `pruebas/constantes.js`.

# listar-entradas (MCP)

`list_entries`: todas las entradas de un contexto del chat (`context_id`), por id y numeradas, `[{ n, id, content, source_type, created_at }]`. Las lee de 1000 en 1000, porque la base no da más de una vez.

| Qué pasa | Qué responde |
|---|---|
| El contexto es del chat | Sus entradas, en JSON |
| El contexto no es del chat | Un error |
| La base no responde | Un error con su motivo |
| El chat no tiene base o proyectos | Que no hay base o acceso |

## Cómo se invoca

`crearListarEntradas({ base, proyectos, contextosPermitidos })` → `{ nombre, definicion, hacer }`, que `mcp/index.js` registra en el servidor.

## De qué depende

- La base de conocimiento (tablas `contexts` y `context_entries`).
- Compartido de conocimiento: `con-acceso.js`, `respuestas.js`, la forma de un id (`constantes.js`) y los contextos permitidos, que le pasa la composición; y, solo en las pruebas, `pruebas/ayudantes.js`, `pruebas/ayudantes-e2e.js` y `pruebas/constantes.js`.

La lectura por tandas (`ayudantes.js`) es como la de [leer-por-tandas](../../../server/conocimiento/leer-por-tandas/) del bridge y la de [copiar-conocimiento](../../../scripts/conocimiento/copiar-conocimiento/), cada una en su proceso.

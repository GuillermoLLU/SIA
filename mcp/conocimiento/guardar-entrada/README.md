# guardar-entrada (MCP)

`ingest_knowledge`: guarda una entrada en un contexto del chat, con sus trozos y sus vectores. Su descripción prohíbe llamarla sin que la persona haya confirmado en el mismo turno el texto y el contexto.

| Argumento | Qué vale |
|---|---|
| `context_id` | El id de un contexto de los proyectos del chat |
| `content` | El texto, de 50 a 50 000 caracteres sin contar los espacios de los lados, que se quitan |
| `source_type` | De dónde sale, de 1 a 40 letras sin tilde, números, `_` o `-` (`conversation` si no se dice) |

Trocea el texto de 500 en 500 caracteres con 75 de solape, cortando en el último párrafo, punto o espacio si pasa de la mitad y sin partir nunca un emoji, y vectoriza cada trozo antes de guardar nada. Ese troceado es fijo: los vectores de toda la base tienen que ser comparables.

Las entradas se guardan de una en una, así que la misma enviada dos veces, aunque sea a la vez, se guarda una sola.

| Qué pasa | Qué responde |
|---|---|
| Se guarda | `{ ok, posicion_en_contexto, chunks, ref_interna }` |
| El contexto ya tiene una entrada con ese texto | `{ ok, ya_estaba, ref_interna }`, la que hay; no guarda nada |
| El contexto no es del chat | Un error; no guarda nada |
| El modelo no se puede cargar, o la base no da los contextos, no deja mirar si ya estaba o no deja crear la entrada | Un error con su motivo; no guarda nada |
| La base no deja guardar los trozos | Un error con su motivo; quita la entrada |
| El chat no tiene base o proyectos | Que no hay base o acceso |

## Cómo se invoca

`crearGuardarEntrada({ base, proyectos, contextosPermitidos, vectorizar })` → `{ nombre, definicion, hacer }`, que `mcp/index.js` registra en el servidor.

## De qué depende

- La base de conocimiento (tablas `contexts`, `context_entries` y `context_chunks`).
- [vectorizar](../vectorizar/), que le pasa la composición.
- Compartido de conocimiento: `con-acceso.js`, `respuestas.js`, la forma de un id (`constantes.js`) y los contextos permitidos, que le pasa la composición; y, solo en las pruebas, `pruebas/ayudantes.js`, `pruebas/ayudantes-e2e.js` y `pruebas/constantes.js`.

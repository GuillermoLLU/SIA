# buscar-conocimiento (MCP)

`search_knowledge`: busca por significado en los proyectos del chat y da los trozos más parecidos a la pregunta, `[{ contexto, similitud, texto }]`, del más al menos parecido. Descarta lo que no llega a 0,7 de similitud.

| Argumento | Qué vale |
|---|---|
| `query` | La pregunta, de 1 a 2000 caracteres sin contar los espacios de los lados |
| `top_k` | Cuántos trozos como máximo, de 1 a 20 (5 si no se dice) |

| Qué pasa | Qué responde |
|---|---|
| Hay trozos parecidos | Los trozos, en JSON |
| No hay ninguno | Que no hay resultados |
| El chat no tiene base o proyectos | Que no hay base o acceso |
| La base no responde o el modelo no se puede cargar | Un error con su motivo |

## Cómo se invoca

`crearBuscarConocimiento({ base, proyectos, vectorizar })` → `{ nombre, definicion, hacer }`, que `mcp/index.js` registra en el servidor.

## De qué depende

- La base de conocimiento (la función `match_chunks`, una vez por proyecto).
- [vectorizar](../vectorizar/), que le pasa la composición.
- Compartido de conocimiento: `con-acceso.js` y `respuestas.js`; y, solo en las pruebas, `pruebas/ayudantes.js`, `pruebas/ayudantes-e2e.js` y `pruebas/constantes.js`.

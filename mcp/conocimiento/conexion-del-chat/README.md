# conexion-del-chat (MCP)

La base de conocimiento y los proyectos del chat, a partir del entorno con el que el bridge lanza el servidor: `{ acceso: { url, clave, headers }, proyectos }`. Los tokens de los proyectos van en la cabecera `x-sia-tokens`. Lo que no tiene su forma se descarta.

| Variable | Qué vale |
|---|---|
| `SIA_SUPABASE_URL` | La dirección `https://` de la base, sin ruta |
| `SIA_SUPABASE_KEY` | Su clave publicable, de 1 a 1000 caracteres visibles |
| `SIA_ACCESS_TOKENS` | Los tokens, separados por comas, de 1 a 1000 caracteres visibles cada uno |
| `SIA_ALLOWED_PROJECTS` | Los ids de los proyectos del chat, separados por comas |

Sin dirección o sin clave, `acceso` es `null`.

## Cómo se invoca

`conexionDelChat(entorno)`, desde `mcp/index.js`.

## De qué depende

De nada.

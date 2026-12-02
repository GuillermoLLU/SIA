# listar-proyectos (bridge)

`GET /api/admin/projects`: los proyectos de la base de conocimiento en uso, por nombre, `[{ id, name, entries }]`, con cuántas entradas tiene cada uno (las de sus contextos). Lee `projects`, `contexts` y `context_entries`, estas a páginas, con el cliente de la base de quien llama.

| Respuesta | Cuándo |
|---|---|
| 200 `[{ id, name, entries }]` | Siempre que la base responda |
| 403 «Tu clave de poder no abre la Administración.» | La clave de quien llama no abre la Administración de la base |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Administración o sin base en uso (router) |
| 503 | La base no deja leer alguna de las tres tablas, con su motivo |

## Cómo se invoca

`rutaListarProyectos(fetchAll)`, desde `server/index.js`, que le pasa `GET /api/admin/projects` y la lectura a páginas del cliente de la base (`fetchAll` de `server/base/client.js`). El router le da el contexto: el cliente de la base de quien llama (`db`) y sus permisos (`perms`).

## De qué depende

- La base de conocimiento en uso, por el cliente que le pasa el router.
- Compartido de conocimiento: el aviso de la Administración (`compartido/constantes.js`) y el error con estado (`compartido/errores.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso).

# proyectos-visibles (bridge)

Los proyectos de una base que ve quien la abre: los que conceden sus tokens, una vez cada uno. Sin base, sin tokens, sin el esquema al día o si la base no deja leerlos, ninguno. La base aplica la misma regla por su cuenta: aquí solo se lee lo que ella deja ver.

`GET /api/access/projects` los da, siempre frescos: es el conocimiento con el que se abre un chat.

| Respuesta | Cuándo |
|---|---|
| 200 `[{ id, name }]` | Siempre que hay base en uso |
| 401 / 503 sin base | Sin sesión o sin base en uso (router) |
| 503 | La base no responde |

## Cómo se invoca

`crearProyectosVisibles({ abrirBase, necesitaEsquema })` → `(base)`, desde `server/index.js`, con [abrir-base](../abrir-base/) y [esquema-de-la-base](../esquema-de-la-base/). Lo usan los chats, el router en el contexto de los enlaces (`projects`) y `rutaProyectosVisibles(proyectosVisibles)`, a la que el router pasa `GET /api/access/projects`.

## De qué depende

- La base de conocimiento (tabla `access_grants` con sus `projects`), por el cliente que le da la composición.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseDeTablasFalsa` y `servirConContexto`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

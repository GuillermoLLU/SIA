# listar-reglas (bridge)

`GET /api/users/rules`: las reglas de priorización, en breve (`{ id, label, builtin }`), para elegir la de cada rol y cada persona. Si la base aún no tiene la básica, va la de serie la primera (`basic`, «Regla básica»).

| Respuesta | Cuándo |
|---|---|
| 200 `{ rules }` | Siempre que la base responda |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base lo rechaza; 503 si no responde |

## Cómo se invoca

`rutaListarReglas(platform)`, desde `server/index.js`, que le pasa `GET /api/users/rules`.

## De qué depende

- Dato ajeno (incidencias): las reglas de priorización, que se crean en el Backlog. Las lee con su propio acceso (`platform_list_rules`) y solo toma su id, su nombre y si es la de serie; la básica de serie es una copia de la de `server/incidencias/compartido/constantes-criterios.js`.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

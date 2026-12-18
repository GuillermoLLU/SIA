# listar-reglas-de-priorizacion (bridge)

`GET /api/backlog/rules`: el catálogo de criterios, con su texto, y las reglas de priorización con los suyos: la básica primero (si la base aún no la tiene, la de serie), después las tres de reparto de serie (Incidencias entrantes, Backlog sin prioridad y Backlog básico, con su tipo en `kind` y sin criterios) y, detrás, las del equipo por nombre. Lo usan el Backlog y Configuración → Priorización.

| Respuesta | Cuándo |
|---|---|
| 200 `{ criteria: [{ id, label }], rules: [{ id, label, criteria, builtin }] }` | Siempre que la base responda |
| 401 / 403 / 423 | Sin sesión, sin la vista Backlog o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaListarReglasDePriorizacion(platform)`, desde `server/index.js`, que le pasa `GET /api/backlog/rules`.

## De qué depende

- La base de la instancia (`platform_list_rules`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: los criterios (`compartido/constantes-criterios.js`) y las reglas (`compartido/reglas.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

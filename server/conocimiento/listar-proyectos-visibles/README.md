# listar-proyectos-visibles (bridge)

`GET /api/access/projects`: los proyectos de la base en uso que ve quien llama, siempre frescos. Es el conocimiento con el que se abre un chat.

| Respuesta | Cuándo |
|---|---|
| 200 `[{ id, name }]` | Siempre que hay base en uso; con la base caída, la lista vacía |
| 401 / 503 sin base | Sin sesión o sin base en uso (router) |

## Cómo se invoca

`rutaListarProyectosVisibles(proyectosVisibles)(req, res, partes, contexto)`, desde `server/index.js`, que la crea con [proyectos-visibles](../proyectos-visibles/) y le pasa `GET /api/access/projects`. Del contexto que da el router usa la base en uso (`base`).

## De qué depende

- Compartido global: `shared/http.js` (`json`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

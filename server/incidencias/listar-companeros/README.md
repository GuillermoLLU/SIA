# listar-companeros (bridge)

`GET /api/issues/teammates`: el equipo de Issues sin quien pregunta, con sus proyectos (`groups`), para elegir a quién traspasar una issue según su origen.

| Respuesta | Cuándo |
|---|---|
| 200 `{ teammates: [{ id, name, groups }] }` | Siempre que la base responda |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaListarCompaneros(platform)`, desde `server/index.js`, que le pasa `GET /api/issues/teammates`.

## De qué depende

- La base de la instancia (`platform_issue_teammates`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

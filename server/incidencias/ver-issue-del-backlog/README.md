# ver-issue-del-backlog (bridge)

`GET /api/backlog/:id`: una issue de la foto entera, para el panel del Backlog, y quién la tiene en SIA (`claimedBy`), o nadie. Solo las de los orígenes de quien mira.

| Respuesta | Cuándo |
|---|---|
| 200 `{ issue, claimedBy }` | Está en la foto y es de sus orígenes |
| 404 «No existe.» | El id no es el de una issue |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto o no es de sus orígenes |
| 401 / 403 / 423 | Sin sesión, sin la vista Backlog o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerIssueDelBacklog({ foto, platform })`, desde `server/index.js`, que le pasa `GET /api/backlog/:id`.

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), los orígenes (`compartido/origen.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `LUIS`, `QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Quién la tiene en SIA está duplicado en [ver-issue](../ver-issue/): solo lo usan las dos.

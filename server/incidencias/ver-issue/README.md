# ver-issue (bridge)

`GET /api/issues/:id`: una issue de la foto entera, con quién la tiene en SIA (`claimedBy`), las demás de su centro en breve (`sameCenter`) y su seguimiento en SIA (`timeline`: sus movimientos y las notas del equipo por orden, con el motivo de cada traspaso dentro de su movimiento; un motivo sin su movimiento, de otra hora u otra persona, se queda como nota) y su familia (`family`: la padre y sus hijas, cada una con su código, su estado, su centro y si está en la foto, y cada hija con su origen, `remedy` o `sia`; `null` si no está relacionada con ninguna) y si es nueva (`isNew`: sin familia y sin ninguna nota del método, ni en Remedy ni en SIA), para el asistente de recurrencia.

| Respuesta | Cuándo |
|---|---|
| 200 `{ issue, sameCenter, timeline, family, isNew }` | Está en la foto |
| 404 «No existe.» | El id no es el de una issue (`INC` y cifras) |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerIssue({ foto, platform })`, desde `server/index.js`, que le pasa `GET /api/issues/:id`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_events`, `platform_issue_notes` y `platform_issue_links`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la forma del id y los avisos (`compartido/constantes.js`) lo de una fila (`compartido/breve.js`) la familia de una issue (`compartido/familia.js`) y qué nota es del método (`compartido/ayudantes-notas.js` y `compartido/notas-del-metodo.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoFija`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

El seguimiento (`ayudantes-seguimiento.js`) está duplicado en [ver-seguimiento](../ver-seguimiento/), y quién la tiene en SIA, en [ver-issue-del-backlog](../ver-issue-del-backlog/): cada pieza la usan solo esas dos features.

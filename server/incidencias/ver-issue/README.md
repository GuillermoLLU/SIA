# ver-issue (bridge)

`GET /api/issues/:id`: una issue de la foto entera, con quién la tiene en SIA (`claimedBy`), la categoría de cierre confirmada al resolverla en SIA con cuándo (`closing`: `{ category, at }`, o `null` si no se ha resuelto en este ordenador o no hay BBDD de borradores), las demás de su centro en breve (`sameCenter`) y su seguimiento en SIA (`timeline`: sus movimientos y las notas del equipo por orden, con el motivo de cada traspaso dentro de su movimiento; un motivo sin su movimiento, de otra hora u otra persona, se queda como nota).

| Respuesta | Cuándo |
|---|---|
| 200 `{ issue, sameCenter, timeline }` | Está en la foto |
| 404 «No existe.» | El id no es el de una issue (`INC` y cifras) |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerIssue({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `GET /api/issues/:id`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_events` y `platform_issue_notes`), por el cliente que le pasa la composición, con el JWT de quien llama.
- La BBDD local de borradores (`compartido/borradores.js`, que abre la composición), de la que lee la categoría confirmada (`ayudantes-cierre.js`), solo si se puede (`intentarEnBorradores`).
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la forma del id y los avisos (`compartido/constantes.js`) y lo de una fila (`compartido/breve.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoFija`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

El seguimiento (`ayudantes-seguimiento.js`) está duplicado en [ver-seguimiento](../ver-seguimiento/), y quién la tiene en SIA, en [ver-issue-del-backlog](../ver-issue-del-backlog/): cada pieza la usan solo esas dos features.

La tabla de las categorías confirmadas al resolver (`resolved_categories`, en la BBDD local de borradores) la crea, si no está, cada una de las dos que la usan: [resolver-issue](../resolver-issue/), que la escribe, y [ver-issue](../ver-issue/), que la lee; cada una lleva su copia (`TABLA_DE_CIERRES`, en `constantes.js`).

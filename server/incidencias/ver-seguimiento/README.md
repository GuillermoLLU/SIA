# ver-seguimiento (bridge)

`GET /api/issues/:id/timeline`: el seguimiento en SIA de una issue, para repintarlo tras una nota o un movimiento: sus movimientos (cogida, devuelta, traspasada, asignada, pasada a la mesa de otra persona) y las notas del equipo, por orden, con su autor, si se editó, su visibilidad (privada, interna o pública; las de antes, internas) y su etiqueta. El motivo de un traspaso va dentro de su movimiento; uno sin su movimiento se queda como nota.

| Respuesta | Cuándo |
|---|---|
| 200 `{ timeline }` | Siempre que la base responda |
| 404 «No existe.» | El id no es el de una issue |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerSeguimiento(platform)`, desde `server/index.js`, que le pasa `GET /api/issues/:id/timeline`.

## De qué depende

- La base de la instancia (`platform_issue_events` y `platform_issue_notes`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

El seguimiento (`ayudantes-seguimiento.js`) está duplicado en [ver-issue](../ver-issue/): solo lo usan las dos.

# traspasar-issue (bridge)

`POST /api/issues/:id/transfer { to, comment }`: traspasa una issue propia a un compañero de Issues. El motivo es obligatorio, va sin espacios alrededor, admite hasta 4000 caracteres y queda como nota del traspaso. Lo hace la base con el origen de la issue de la foto, que solo la deja pasar a quien tiene ese conocimiento.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Traspasada |
| 400 «Elige a qué compañero traspasarla.» | `to` no es un id de persona |
| 400 «Escribe el motivo del traspaso.» | Sin motivo, o solo con espacios |
| 400 «El motivo admite hasta 4.000 caracteres.» | El motivo pasa de 4000 caracteres |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaTraspasarIssue({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/transfer`.

## De qué depende

- La base de la instancia (`platform_transfer_issue`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la forma del id y su aviso (`compartido/constantes.js`), el origen para la base (`compartido/origen.js`) y si un texto tiene algo escrito (`compartido/con-texto.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

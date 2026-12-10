# pasar-a-mi-mesa (bridge)

`POST /api/issues/:id/take`: pasa a la mesa de quien llama una issue que tiene otra persona, o nadie en SIA (por ejemplo, la de un compañero de vacaciones). Lo hace la base con el origen de la issue de la foto, porque solo la lleva quien tiene ese conocimiento; si ya no está en la foto, sin origen.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Pasada a su mesa |
| 404 «No existe.» | El id no es el de una issue |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaPasarAMiMesa({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/take`.

## De qué depende

- La base de la instancia (`platform_take_issue`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la forma del id y su aviso (`compartido/constantes.js`) y el origen para la base (`compartido/origen.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

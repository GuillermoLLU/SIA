# asignar-issue (bridge)

`POST /api/backlog/:id/assign { to }`: asigna una issue a alguien del equipo de Issues: pasa a su mesa. Lo hace la base con el origen de la issue de la foto, que solo la deja asignar a quien tiene ese conocimiento.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Asignada |
| 400 «Elige a quién asignarla.» | `to` no es un id de persona |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 401 / 403 / 423 | Sin sesión, sin la vista Backlog o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAsignarIssue({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/backlog/:id/assign`.

## De qué depende

- La base de la instancia (`platform_assign_issue`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), el origen para la base (`compartido/origen.js`) y la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

# pasar-a-mi-mesa (bridge)

`POST /api/issues/:id/take`: pasa a la mesa de quien llama una issue que tiene otra persona, o nadie en SIA (por ejemplo, la de un compañero de vacaciones). Lo hace la base con el origen de la issue de la foto, porque solo la lleva quien tiene ese conocimiento; si ya no está en la foto, sin origen. Con Remedy conectado, pasa además a su nombre en Remedy, en el estado en que estaba (si ya lo lleva, no se cambia nada); si Remedy no lo acepta, sigue siendo suya en SIA y se dice.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Pasada a su mesa |
| 404 «No existe.» | El id no es el de una issue |
| Estado de Remedy «INC… ya es tuya en SIA, pero Remedy no la ha cambiado: motivo» | Remedy no la pasa a su nombre (503 si no dice estado) |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaPasarAMiMesa({ foto, platform, enRemedy })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/take`. Lo hace `pasarAMiMesa` (`ayudantes-pasar.js`), con la E/S que le llega.

## De qué depende

- La base de la instancia (`platform_take_issue`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la escritura en Remedy (`compartido/remedy.js`, `escrituraEnRemedy`, que también le da), lo que cambia en Remedy al coger (`compartido/ayudantes-coger.js`), la forma del id y su aviso (`compartido/constantes.js`) y el origen para la base (`compartido/origen.js`).
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`enRemedyFalso`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Las unitarias de `ayudantes-pasar.js` llevan sus mutantes (`pruebas/mutantes.js`).

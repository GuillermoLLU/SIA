# borrar-regla (bridge)

`DELETE /api/backlog/rules/:id`: borra una regla de priorización. La base no deja borrar la básica ni las tres de reparto de serie, y quien tenía la borrada pasa a la básica.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Borrada |
| 404 «no encontrado» | El id no es el de una regla |
| 401 / 403 / 423 | Sin sesión, sin la vista Backlog o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaBorrarRegla(platform)`, desde `server/index.js`, que le pasa `DELETE /api/backlog/rules/:id`.

## De qué depende

- La base de la instancia (`platform_delete_rule`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: el aviso de lo que no se encuentra (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`REGLA_NUEVA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

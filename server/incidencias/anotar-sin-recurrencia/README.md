# anotar-sin-recurrencia (bridge)

`POST /api/issues/:id/recurrence/none`: el paso 2 del asistente de recurrencia cuando no se encuentra ninguna. Deja en la issue la nota interna [RECURRENCIA] «No se ha encontrado recurrencia en Remedy.» y da su id.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | Anotada |
| 404 «No existe.» | El id no es el de una issue |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAnotarSinRecurrencia(platform)`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/none`.

## De qué depende

- La base de la instancia (`platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`NOTA_NUEVA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

No toma decisiones propias: la ruta lleva unitarias con la base falsa y el e2e comprueba la nota que llega a la base.

# mirar-los-jira (bridge)

`POST /api/issues/escalations/check`: «Refrescar» en Seguimiento · Equipo. Mira los Jira de los escalados en el acto, sin esperar a la media hora (si ya se están mirando, espera a esa mirada), y dice cuándo.

| Respuesta | Cuándo |
|---|---|
| 200 `{ checkedAt }` | Siempre |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaMirarLosJira(mirar)`, desde `server/index.js`, con el `mirar` de [vigilar-los-jira](../vigilar-los-jira/), que espera a haber mirado, que le pasa `POST /api/issues/escalations/check`.

## De qué depende

- Compartido global: `shared/http.js` (`json`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`issue`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

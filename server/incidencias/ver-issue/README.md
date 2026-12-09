# ver-issue (bridge)

`GET /api/issues/:id`: una issue de la foto puesta al día (con Remedy, si ha caducado, se vuelve a leer antes) entera, con quién la tiene en SIA (`claimedBy`), su pestaña Relaciones (`relations`: la recurrencia por los filtros del método, con su grupo de Remedy completo, porque las que la foto no tiene se leen de Remedy al momento y, si no responde, van solo con su número; si se relaciona desde aquí, `editable`, porque es de mi mesa; los pasos del método hechos, contando las notas de SIA; y los antecedentes que ya tiene su grupo) y su seguimiento en SIA (`timeline`: sus movimientos y las notas del equipo por orden, con el motivo de cada traspaso dentro de su movimiento; un motivo sin su movimiento, de otra hora u otra persona, se queda como nota).

| Respuesta | Cuándo |
|---|---|
| 200 `{ issue, relations, timeline }` | Está en la foto |
| 404 «No existe.» | El id no es el de una issue (`INC` y cifras) |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |
| Estado de Remedy | No se puede leer la foto de Remedy y no hay ninguna anterior de esa conexión: el rechazo de Remedy, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerIssue({ foto, platform, lectura })`, desde `server/index.js`, que le pasa `GET /api/issues/:id`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_events` y `platform_issue_notes`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición y que pone al día antes de buscar), la forma del id y los avisos (`compartido/constantes.js`) las reglas de las relaciones (`compartido/ayudantes-relaciones.js`), si es suya (`compartido/es-mia.js`), sus notas de SIA (`compartido/notas-del-equipo.js`) y lo que se lee de Remedy al momento (`compartido/remedy.js`, `lecturaDeRemedy`, que le da la composición).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoFija`, `fotoQueSePoneAlDia`, `issue`, `lecturaFalsa`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

El seguimiento (`ayudantes-seguimiento.js`) está duplicado en [ver-seguimiento](../ver-seguimiento/), y quién la tiene en SIA, en [ver-issue-del-backlog](../ver-issue-del-backlog/): cada pieza la usan solo esas dos features.

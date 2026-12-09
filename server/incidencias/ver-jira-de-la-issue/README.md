# ver-jira-de-la-issue (bridge)

`GET /api/issues/:id/jira`: el Jira de su escalado (la primera clave de Jira de su número de proveedor) con su detalle de ahora, para establecer el diagnóstico o reabrirlo cuando el Jira ya está resuelto. Sobre la foto puesta al día.

Da la clave (`key`), su detalle (`jira`, con sus últimos comentarios, el más reciente primero; o `null` con el porqué en `jiraError`: sin Jira configurado, que no existe o que no se llega), el enlace a su Jira (`url`, vacío sin Jira), el diagnóstico que se propone para retocarlo (`diagnosis`: «Diagnóstico del escalado de <clave>: » y su comentario de cierre) y el comentario de cierre (`closing`: el último comentario del Jira, o `null`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ key, jira, jiraError?, url, diagnosis, closing }` | Lleva un Jira |
| 404 «No existe.» | El id no es el de una issue |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 404 «Esta incidencia no lleva un Jira en su número de proveedor.» | Su número de proveedor no tiene clave de Jira |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaVerJiraDeLaIssue({ foto, jira, jiraBase })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/jira`. Lo hace `verJiraDeLaIssue` (`ayudantes.js`).

## De qué depende

- El Jira de los escalados (`compartido/jira.js`) y la base del Jira configurado (`jiraBase`), que le da la composición.
- Compartido de incidencias: la foto (`compartido/foto.js`), el detalle o su porqué y el enlace (`compartido/detalle-de-jira.js`), el diagnóstico que se propone y el comentario de cierre (`compartido/ayudantes-escalados.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/jira.js` (`jiraKey`), `shared/http.js` (`json` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoEnMemoria`, `issue`, `jiraFalso`, `servirComo`), el arnés de e2e de incidencias y `shared/pruebas/ayudantes.js` (`pedir`) y `constantes.js` (`E2E`).

La lógica lleva unitarias sin red ni disco y mutantes; la ruta, las suyas y el e2e, sin Jira configurado.

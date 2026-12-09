# reabrir-escalado (bridge)

`POST /api/issues/:id/reopen { reason }`: «Reabrir escalado» si la solución del Jira no convence. Solo sobre una issue mía, Pendiente, con un Jira en su número de proveedor que ya esté en un estado final (resuelto, cerrado o descartado); hace falta Jira configurado (o el Sandbox) para mirarlo. Si se comenta en Jira (de momento, con el Sandbox), lo devuelve a un estado abierto (la transición «Reabrir» o la que va a un estado abierto; `compartido/ayudantes-escalados.js`, `transicionDeReabrir`) y lo comenta con el motivo; si el comentario falla, se dice. Después deja la nota [ACTUALIZAR ESCALADO] con el motivo (y a qué estado pasa) en SIA y, con Remedy, como nota de trabajo, y el vigía de los escalados lo vuelve a mirar.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, key, jira: 'reopened' \| 'skipped', status?, warning? }` | Reabierto en Jira (`status`: a qué estado pasa) o solo anotado |
| 400 «Escribe por qué no convence la solución.» | Sin motivo o de más de 20.000 caracteres |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o no está en la foto |
| 403 «Solo puedes reabrir el escalado de tus incidencias.» | No es suya |
| 409 «Esta incidencia no lleva un Jira en su número de proveedor.» / «Solo se reabre el escalado de una incidencia pendiente.» | Sin Jira o no está Pendiente |
| 409 sin Jira configurado / «… no existe en Jira…» / «… no está resuelto…» / «… no tiene ninguna transición…» | No se puede reabrir en Jira |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaReabrirEscalado({ foto, platform, enRemedy, jira, jiraComenta, mirarLosJira })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/reopen`. Lo hace `reabrirEscalado` (`ayudantes.js`).

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_add_issue_note`), con el JWT de quien llama.
- Remedy y Jira, por lo que le da la composición: la escritura en Remedy (`escrituraEnRemedy`), el Jira de los escalados (`compartido/jira.js`), si se comenta en Jira (`jiraComenta`) y mirar ya los escalados (`mirarLosJira`, de [vigilar-los-jira](../vigilar-los-jira/)).
- Compartido de incidencias: la foto (`compartido/foto.js`), si es mía (`compartido/ayudantes-mia.js`), si el Jira está en un estado final y la transición de reabrir (`compartido/ayudantes-escalados.js`), la etiqueta de la nota (`compartido/constantes-escalados.js`), dejar una nota (`compartido/nota-de-sia.js`), si un texto tiene algo escrito (`compartido/con-texto.js`) y el tope de los textos y la forma del id (`compartido/constantes.js`).
- Compartido global: `shared/jira.js` (`jiraKey`), `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoEnMemoria`, `issue`, `jiraFalso`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `NOTA_NUEVA`, `QUIEN`), el arnés de e2e de incidencias y `shared/pruebas/ayudantes.js` (`pedir`) y `constantes.js` (`E2E`).

La lógica lleva unitarias sin red ni disco y mutantes; la ruta, las suyas y el e2e, sin Jira configurado.

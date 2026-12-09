# reclamar-respuesta (bridge)

`POST /api/issues/:id/chase { note, message }`: «Reclamar respuesta» a quien tiene parada una incidencia pendiente. La nota interna de la reclamación (`note`: a quién y qué, la redacta la web) queda en SIA y, con Remedy, como nota de trabajo; y, si su número de proveedor lleva un Jira y se comenta en Jira (de momento, con el Sandbox), la reclamación (`message`) va como comentario en ese Jira («Reclamación de soporte por INC…»). Lo que falla en Remedy o en el Jira se dice en `warning` y lo anotado se queda.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id, remedy, jira: 'commented' \| 'skipped', key?, warning? }` | Reclamada: la nota (`id`), si llegó a Remedy y si se comentó en su Jira (`key`) |
| 400 «Escribe qué le reclamas.» | Falta la nota o el mensaje, o pasan de 20.000 caracteres |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o no está en la foto |
| 409 «Solo se reclama respuesta en una incidencia pendiente.» | No está Pendiente |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaReclamarRespuesta({ foto, platform, enRemedy, jira, jiraComenta })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/chase`. Lo hace `reclamarRespuesta` (`ayudantes.js`).

## De qué depende

- La base de la instancia (`platform_add_issue_note`), con el JWT de quien llama.
- Remedy y Jira, por lo que le da la composición: la escritura en Remedy (`escrituraEnRemedy`), el Jira de los escalados (`compartido/jira.js`) y si se comenta en Jira (`jiraComenta`).
- Compartido de incidencias: la foto (`compartido/foto.js`), dejar una nota (`compartido/nota-de-sia.js`), si un texto tiene algo escrito (`compartido/con-texto.js`) y la forma del id, el tope de los textos y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/jira.js` (`jiraKey`), `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoEnMemoria`, `issue`, `jiraFalso`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `NOTA_NUEVA`, `QUIEN`), el arnés de e2e de incidencias y `shared/pruebas/ayudantes.js` (`pedir`) y `constantes.js` (`E2E`).

La lógica lleva unitarias sin red ni disco y mutantes; la ruta, las suyas y el e2e, sin Remedy ni Jira.

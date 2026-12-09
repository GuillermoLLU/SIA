# diagnosticar-escalado (bridge)

`POST /api/issues/:id/diagnose { text }`: «Establecer diagnóstico» cuando el escalado ya ha respondido. Solo sobre una issue mía (`compartido/ayudantes-mia.js`) aún abierta. Deja la nota [DIAGNOSTICO] en SIA y, con Remedy, como nota de trabajo; la de un escalado (con un Jira en su número de proveedor) empieza «Diagnóstico del escalado de <Jira>: » y, si se ha borrado ese principio, se pone. Con el diagnóstico vuelve a trabajarse: una Pendiente pasa a En curso en Remedy, a nombre de quien la tiene (o de quien diagnostica, si no tiene responsable). Si Remedy no la cambia, se dice en `warning`.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, started, warning? }` | Anotado; `started`: si pasó a En curso en Remedy |
| 400 «Escribe el diagnóstico.» | Sin texto o de más de 20.000 caracteres |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o no está en la foto |
| 403 «Solo puedes diagnosticar tus incidencias.» | No es suya |
| 409 «Esta incidencia ya está resuelta o cerrada.» | No está abierta |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaDiagnosticarEscalado({ foto, platform, enRemedy })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/diagnose`. Lo hace `diagnosticar` (`ayudantes.js`).

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_add_issue_note`), con el JWT de quien llama.
- La escritura en Remedy (`escrituraEnRemedy`), que le da la composición.
- Compartido de incidencias: la foto (`compartido/foto.js`), si es mía (`compartido/ayudantes-mia.js`), el prefijo del diagnóstico (`compartido/ayudantes-escalados.js`, `conPrefijo`), dejar una nota (`compartido/nota-de-sia.js`), si un texto tiene algo escrito (`compartido/con-texto.js`) y lo abierto, el tope de los textos y la forma del id (`compartido/constantes.js`).
- Compartido global: `shared/jira.js` (`jiraKey`), `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoEnMemoria`, `issue`, `jiraFalso`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `NOTA_NUEVA`, `QUIEN`), el arnés de e2e de incidencias y `shared/pruebas/ayudantes.js` (`pedir`) y `constantes.js` (`E2E`).

La lógica lleva unitarias sin red ni disco y mutantes; la ruta, las suyas y el e2e, sin Remedy.

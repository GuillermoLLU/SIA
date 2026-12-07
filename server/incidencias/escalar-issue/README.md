# escalar-issue (bridge)

`POST /api/issues/:id/escalate { mode, dest, destOther, linked, linkedOther, reason, jiraPriority, sent, mins, comment, step }`: confirmar Escalar o Unir a un ticket. Solo sobre una issue de la foto que sea de quien llama y que se esté trabajando (Asignada o En curso) o ya Resuelta, por la causa raíz; una Pendiente ya espera a un tercero (`compartido/escalable.js`). Comprueba otra vez las notas del método hasta el análisis y lo que no puede faltar: al unir (`mode: 'link'`), el ticket (el elegido o el escrito si es «otro») y el comentario para el ticket; al escalar, a qué equipo (el elegido o el escrito si es «otro») y qué pasa. Si cumple, el borrador deja de hacer falta; si no se puede borrar, se queda. Aún no sale nada hacia Remedy. Las notas del método son las de Remedy y las escritas en SIA con su etiqueta, internas o públicas (`compartido/notas-del-equipo.js`): lo ya anotado en SIA cuenta aunque Remedy aún no lo tenga.

Lo que llega se valida como el borrador: un objeto con el modo (`escalate`, el de serie, o `link`), los textos (lo que falta, vacío) de hasta 20.000 caracteres y el paso del 1 al 6 (el 6, nutrir el ticket al unir).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, sent: false }` | Escalada o unida, aún sin enviar a Remedy |
| 400 «El borrador no es válido.» / «Un texto pasa de 20.000 caracteres.» | Lo que llega no vale |
| 400 «Falta: …» | Falta el ticket, el comentario, el equipo o qué pasa |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes escalar tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta issue ya espera a un tercero o está cerrada.» | Está Pendiente, Cerrada o Cancelada |
| 409 «Para escalar faltan en Remedy: …» | Faltan notas del método, que se dicen |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaEscalarIssue({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/escalate`.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_issue_notes`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede escalar (`compartido/escalable.js`), las notas del método (`compartido/notas-del-metodo.js`) y las del equipo (`compartido/notas-del-equipo.js`), si un texto tiene algo escrito (`compartido/con-texto.js`), si lo que llega es un objeto (`compartido/es-objeto.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `comoNotasDeSia`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Cómo se validan los campos de Escalar (`ayudantes-campos.js` y sus constantes) está duplicado en [guardar-borrador-de-escalar](../guardar-borrador-de-escalar/): solo lo usan las dos.

# escalar-issue (bridge)

`POST /api/issues/:id/escalate { mode, dest, destOther, linked, linkedOther, reason, jiraPriority, sent, mins, comment, target, jiraFound, level, step }`: confirmar Escalar o Unir a un ticket. Solo sobre una issue de la foto que sea de quien llama y que se esté trabajando (Asignada o En curso) o ya Resuelta, por la causa raíz; una Pendiente ya espera a un tercero (`compartido/escalable.js`). Comprueba otra vez las notas del método hasta el análisis y lo que no puede faltar: al unir (`mode: 'link'`), el ticket (el elegido o el escrito si es «otro») y el comentario para el ticket; al escalar, a qué equipo (el elegido o el escrito si es «otro») y qué pasa. Las notas del método son las de Remedy y las escritas en SIA con su etiqueta, internas o públicas (`compartido/notas-del-equipo.js`): lo ya anotado en SIA cuenta aunque Remedy aún no lo tenga. Si cumple, se hace y el borrador deja de hacer falta (si no se puede borrar, se queda).

- **Escalar de nuevo:** el Jira aún no se crea (falta SIGLO), pero queda la nota interna [NUEVO ESCALADO] (a quién, con el nombre del destino que manda la web en `target`, la prioridad del Jira y qué pasa), el aviso público al centro en forma de carta, en el idioma de su apertura, y en Remedy pasa a Pendiente de proveedor; una Resuelta, por la causa raíz, sigue Resuelta y no se avisa al centro. La nota [ANTECEDENTES] se completa con lo buscado en Jira al abrir Escalar (`jiraFound`: los escalados parecidos o ninguno): si es mía y aún la puedo editar (`compartido/edicion.js`), se edita en SIA; si no, se deja una nueva con lo que decía. En Remedy, que no edita notas, va siempre como una nueva.
- **Unir a un ticket:** el ticket, como lo escribe el técnico (con prefijos como «ITD:»), tiene que ser uno solo, de Jira (PROYECTO-número) o una incidencia de Remedy (INC y 12 dígitos), al que aún no esté unida y vivo (el Jira, en Jira; la incidencia, en Remedy). Se vincula como en Relaciones (`compartido/escalados.js`): en Remedy, la clave delante en el número de proveedor y Pendiente de proveedor, la nota [ACTUALIZAR ESCALADO] con el comentario y el aviso público al centro; con el Sandbox, el comentario también en el Jira.
- **A un N3** (`level`, el nivel del destino o del escalado al que se une, del catálogo de la web): la etiqueta ITD y, si no es una petición de servicio, bug del sistema con el nombre de producto simulado (GESTION).

Lo que Remedy o Jira no acepten después de lo principal (una nota, el paso a Pendiente, los antecedentes, N3, el comentario en el Jira) se dice en `warning` y lo demás sigue; sin Remedy, todo se queda en SIA.

Lo que llega se valida como el borrador: un objeto con el modo (`escalate`, el de serie, o `link`), los textos (lo que falta, vacío) de hasta 20.000 caracteres y el paso del 1 al 6 (el 6, nutrir el ticket al unir).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, sent: false, note: true, notified, background: 'edited' \| 'added', categorized?, warning? }` | Escalada de nuevo; `notified`: si se avisó al centro; `categorized`: si se categorizó como bug (N3) |
| 200 `{ ok: true, sent: true, key, vendor, jira: 'commented' \| 'skipped', notified, categorized?, warning? }` | Unida al ticket `key`, con su número de proveedor `vendor` |
| 400 «El borrador no es válido.» / «Un texto pasa de 20.000 caracteres.» | Lo que llega no vale |
| 400 «Falta: …» | Falta el ticket, el comentario, el equipo o qué pasa |
| 400 «El ticket al que unirla no es válido: PROYECTO-número o INC y 12 dígitos.» | El ticket escrito no es uno solo y válido |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes escalar tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta issue ya espera a un tercero o está cerrada.» | Está Pendiente, Cerrada o Cancelada |
| 409 «Para escalar faltan en Remedy: …» | Faltan notas del método, que se dicen |
| 409 «Ya está unida a …» | Su número de proveedor ya lleva ese ticket |
| 409 «… no existe en Jira…» / «… no existe en Remedy…» / «… está en un estado final…» / sin Jira para comprobarlo | El ticket no existe o ya no está vivo |
| 409 «Vincular escribe en Remedy…» | Unir sin Remedy configurado |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaEscalarIssue({ foto, platform, borradores, enRemedy, lectura, jira, jiraComenta, ahora })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/escalate`. Lo hace `escalarIssue` (`escalar-issue.js`), con lo de escalar de nuevo y unir en `ayudantes-escalar.js`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes`, `platform_add_issue_note` y `platform_edit_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Remedy y Jira, por lo que le da la composición: la escritura en Remedy (`compartido/remedy.js`, `escrituraEnRemedy`), lo que se lee de Remedy al momento (`lecturaDeRemedy`, el ticket al que se une si es una incidencia), el Jira de los escalados (`compartido/jira.js`) y si se comenta en Jira (`jiraComenta`: de momento, solo con el Sandbox).
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede escalar (`compartido/escalable.js`), las notas del método (`compartido/notas-del-metodo.js`) y las del equipo (`compartido/notas-del-equipo.js`), dejar una nota (`compartido/nota-de-sia.js`), si se puede editar una nota (`compartido/edicion.js`), las reglas de los escalados (`compartido/ayudantes-escalados.js` y sus constantes), vincular y N3 (`compartido/escalados.js`), la etiqueta de los antecedentes (`compartido/constantes-relaciones.js`), si un texto tiene algo escrito (`compartido/con-texto.js`), si lo que llega es un objeto (`compartido/es-objeto.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `comoNotasDeSia`, `fotoEnMemoria`, `issue`, `jiraFalso`, `lecturaFalsa`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `NOTA_NUEVA`, `QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Cómo se validan los campos de Escalar (`ayudantes-campos.js` y sus constantes) está duplicado en [guardar-borrador-de-escalar](../guardar-borrador-de-escalar/): solo lo usan las dos. Aquí lleva además `target`, `jiraFound` y `level`, que solo se mandan al confirmar.

La lógica (`escalar-issue.js`, `ayudantes-escalar.js`, las comprobaciones de `ayudantes.js` y los campos) lleva unitarias sin red ni disco (`escalar.test.js`, `envio.test.js`, `campos.test.js`) y mutantes; la ruta, las suyas (`rutas.test.js`: el id, el JSON y el borrador) y el e2e, que escala sin Remedy.

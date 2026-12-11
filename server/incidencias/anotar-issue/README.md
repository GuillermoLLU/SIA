# anotar-issue (bridge)

`POST /api/issues/:id/notes { body, visibility?, tag? }`: añade una nota del equipo a una issue y da su id. El texto es obligatorio, va sin espacios alrededor y admite hasta 4000 caracteres; la visibilidad es privada (solo quien la escribe), interna (todo Issues; la de serie) o pública (también el centro); y la etiqueta, opcional, una de las del método que se escriben a mano (`SITUACION INICIAL`, `MAJOR INCIDENT`, `ANALISIS`, `DIAGNOSTICO`, `ACT`, `INF` y `SERVREST`) o de llamada (`CALLOK` y `CALLKO`).

Las notas que deja solo SIA al hacer lo suyo no se escriben a mano, ni con la etiqueta ni escrita delante del texto («[RESOLUCION] …», con o sin tilde, en mayúsculas o no): la recurrencia y los antecedentes (la pestaña Relaciones), el escalado (`ESCALADO`, `ACTUALIZAR ESCALADO` y `NUEVO ESCALADO`: al vincularla a un escalado o crearlo en Escalar) y la resolución (Resolver). Incidente mayor y servicio restablecido son solo de una incidencia crítica, según la foto (si ya no está en la foto, valen).

Con Remedy conectado, la interna y la pública se escriben también como nota de trabajo de Remedy («[ETIQUETA] texto», con su `View Access`: `Internal` o `Public`); la privada no sale de SIA. Si Remedy no la acepta, se queda en SIA y se avisa, sin error: reintentarla la duplicaría en SIA. La de situación inicial empieza el trabajo: una Asignada pasa a En curso en Remedy, en dos pasos si aún no tiene responsable allí (primero a nombre de quien la escribe y después En curso, para que el histórico lo cuente así), y la respuesta lo dice (`started`), para que la web relea la issue.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id, remedy }` | Guardada; `remedy`, si se ha escrito también en Remedy |
| 200 `{ id, remedy: true, started: true }` | Guardada, y la Asignada ha pasado a En curso en Remedy |
| 200 `{ id, remedy: false, warning }` | Guardada en SIA, pero Remedy no la ha aceptado («Nota guardada en SIA, pero no en Remedy: motivo») |
| 200 `{ id, remedy: true, started: false, warning }` | Guardada, pero Remedy no la ha pasado a En curso («Nota guardada, pero Remedy no ha pasado INC… a En curso: motivo») |
| 400 «Escribe la nota.» | Sin texto, o solo con espacios |
| 400 «La nota necesita texto, hasta 4.000 caracteres.» | El texto pasa de 4000 caracteres |
| 400 «Una nota es privada, interna o pública.» | Otra visibilidad |
| 400 «La nota de … la deja …» | Una de las que deja solo SIA, por la etiqueta o escrita delante |
| 400 «Esa etiqueta no existe.» | Otra etiqueta |
| 400 «Las notas de incidente mayor y de servicio restablecido son solo de una incidencia crítica.» | Una de esas en una que no es crítica |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAnotarIssue({ foto, platform, enRemedy })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/notes`. Lo hace `anotarIssue` (`ayudantes-anotar.js`), con la E/S que le llega; las reglas (qué nota vale, la nota de Remedy y los pasos para empezar) son puras, en `ayudantes.js`.

## De qué depende

- La base de la instancia (`platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la escritura en Remedy (`compartido/remedy.js`, `escrituraEnRemedy`, que también le da), la forma del id y su aviso (`compartido/constantes.js`) y si un texto tiene algo escrito (`compartido/con-texto.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`enRemedyFalso`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`NOTA_NUEVA`, `QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Las unitarias de `ayudantes.js`, `constantes.js` y `ayudantes-anotar.js` llevan sus mutantes (`pruebas/mutantes.js`).

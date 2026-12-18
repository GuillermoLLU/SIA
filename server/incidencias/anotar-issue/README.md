# anotar-issue (bridge)

`POST /api/issues/:id/notes { body, visibility?, tag? }`: añade una nota del equipo a una issue y da su id. El texto es obligatorio, va sin espacios alrededor y admite hasta 4000 caracteres; la visibilidad es privada (solo quien la escribe), interna (todo Issues; la de serie) o pública (también el centro, cuando SIA envíe por SIGLO; hasta entonces se queda en SIA); y la etiqueta del método, opcional, una de las del equipo (`SITUACION INICIAL`, `MAJOR INCIDENT`, `RECURRENCIA`, `ANTECEDENTES`, `ANALISIS`, `DIAGNOSTICO`, `ACT`, `INF`, `ESCALADO`, `CALLOK`, `CALLKO`, `SERVREST` y `RESOLUCION`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | Guardada |
| 400 «Escribe la nota.» | Sin texto, o solo con espacios |
| 400 «La nota necesita texto, hasta 4.000 caracteres.» | El texto pasa de 4000 caracteres |
| 400 «Una nota es privada, interna o pública.» | Otra visibilidad |
| 400 «Esa etiqueta no existe.» | Otra etiqueta |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAnotarIssue(platform)`, desde `server/index.js`, que le pasa `POST /api/issues/:id/notes`.

## De qué depende

- La base de la instancia (`platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la forma del id y su aviso (`compartido/constantes.js`) y si un texto tiene algo escrito (`compartido/con-texto.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`NOTA_NUEVA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

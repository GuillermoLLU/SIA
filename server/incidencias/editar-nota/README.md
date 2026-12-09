# editar-nota (bridge)

`PUT /api/issues/:id/notes/:nota { body }`: edita una nota propia durante las 24 horas siguientes a escribirla; después queda como está. El texto es obligatorio, va sin espacios alrededor y admite hasta 4000 caracteres. La base ya exige que sea propia (y esconde las privadas de los demás); aquí se decide el plazo y lo que se le dice a la persona.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Editada |
| 400 «Escribe la nota.» | Sin texto, o solo con espacios |
| 400 «La nota necesita texto, hasta 4.000 caracteres.» | El texto pasa de 4000 caracteres |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 403 «Solo puedes editar tus propias notas.» | Es de otra persona |
| 403 «Una nota solo se puede editar durante las 24 horas siguientes a escribirla.» | Han pasado más de 24 horas |
| 403 «Esa nota ya no existe.» | La issue no tiene esa nota |
| 404 «No existe.» | El id no es el de una issue |
| 404 «Esa nota no existe.» | La nota no es un número mayor que 0 |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaEditarNota(platform)`, desde `server/index.js`, que le pasa `PUT /api/issues/:id/notes/:nota`.

## De qué depende

- La base de la instancia (`platform_issue_notes` y `platform_edit_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la forma del id y su aviso (`compartido/constantes.js`), si un texto tiene algo escrito (`compartido/con-texto.js`) y si se puede editar una nota (`compartido/edicion.js`: solo la propia y en sus 24 horas), que comparte con Escalar.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `LUIS`, `QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

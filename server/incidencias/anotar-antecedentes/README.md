# anotar-antecedentes (bridge)

`POST /api/issues/:id/recurrence/background { parents }`: el paso 3 del asistente de recurrencia. Las marcadas tienen que ser incidencias cerradas de su módulo ([buscar-recurrencia](../buscar-recurrencia/)) y la issue, de quien llama.

Los antecedentes no se guardan aparte: deja la nota interna [ANTECEDENTES] («Antecedentes en Remedy: {código} ({texto}); …» o, sin ninguna, «Sin antecedentes.») en todas las incidencias de su familia de Remedy, la padre y sus hijas, o solo en ella si no tiene familia, una detrás de otra (`platform_add_issue_note`). Salen en Seguimiento, como cualquier nota del método.

Da la familia de la issue (`family`). Solo busca en la foto (las cerradas de los últimos días) hasta tener la búsqueda en Remedy.

| Respuesta | Cuándo |
|---|---|
| 200 `{ family }` | Anotados |
| 403 «Esa issue no es tuya.» | Quien llama no la tiene en SIA ni es su responsable en Remedy |
| 400 «Una de las marcadas ya no es un antecedente: vuelve a buscar.» | Sin la lista, una repetida o una que no está entre los antecedentes |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAnotarAntecedentes({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/background`.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`), si la issue es de quien llama (`compartido/es-mia.js`), las candidatas (`compartido/candidatas.js`), la familia (`compartido/familia.js`), la llamada de la nota (`compartido/llamadas.js`), hacerlas una detrás de otra (`compartido/en-orden.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa, que apunta a qué funciones se llama).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes.js`: qué falla en lo marcado, la nota y las incidencias de la familia) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e anota en una hija y comprueba la nota en ella y en la padre.

# anotar-antecedentes (bridge)

`POST /api/issues/:id/recurrence/background { parents }`: el paso 3 del asistente de recurrencia. Las marcadas tienen que ser padres cerradas de su centro y módulo ([buscar-recurrencia](../buscar-recurrencia/)). En una sola operación de la base:

- deja la nota interna [ANTECEDENTES] («Antecedentes en Remedy: {código} ({texto}); …» o, sin ninguna, «Sin antecedentes.») en todas las incidencias de su grupo, la padre y sus hijas, o solo en ella si no tiene familia;
- guarda cada antecedente en la padre del grupo (o en ella, si no tiene familia), una sola vez, para que salga en el grafo de toda la familia.

Da la familia como queda (`family`), con sus antecedentes. Solo busca en la foto (las cerradas de los últimos días) hasta tener la búsqueda en Remedy.

| Respuesta | Cuándo |
|---|---|
| 200 `{ family }` | Anotados |
| 400 «Una de las marcadas ya no es un antecedente: vuelve a buscar.» | Sin la lista, una repetida o una que no está entre los antecedentes |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (403 «Esa issue no es tuya.»); 503 si no responde |

## Cómo se invoca

`rutaAnotarAntecedentes({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/background`.

## De qué depende

- La base de la instancia (`platform_issue_links`, `platform_issue_claims`, `platform_issue_backgrounds` y `platform_record_background`), por el cliente que le pasa la composición, con el JWT de quien llama. La base comprueba que la issue es de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`), las candidatas (`compartido/candidatas.js`), la familia (`compartido/familia.js` y, para darla como queda, `compartido/leer-familia.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa, que guarda las relaciones y los antecedentes mientras corre).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes.js`: qué falla en lo marcado, la nota y las incidencias del grupo) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e anota en una hija y lee los antecedentes desde la padre.

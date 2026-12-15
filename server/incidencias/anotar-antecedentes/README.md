# anotar-antecedentes (bridge)

`POST /api/issues/:id/recurrence/background { parents }`: el paso 3 del asistente de recurrencia. Deja en la issue la nota interna [ANTECEDENTES] con las padres cerradas marcadas, que tienen que ser de las de su centro y módulo ([buscar-recurrencia](../buscar-recurrencia/)): «Antecedentes en Remedy: {código} ({texto}); …» o, sin ninguna, «Sin antecedentes.». Da su id. Solo busca en la foto (las cerradas de los últimos días) hasta tener la búsqueda en Remedy.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | Anotada |
| 400 «Una de las marcadas ya no es un antecedente: vuelve a buscar.» | Sin la lista, una repetida o una que no está entre los antecedentes |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAnotarAntecedentes({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/background`.

## De qué depende

- La base de la instancia (`platform_issue_links`, `platform_issue_claims` y `platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`), las candidatas (`compartido/candidatas.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`NOTA_NUEVA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes.js`: qué falla en lo marcado y la nota) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e comprueba la nota que llega a la base.

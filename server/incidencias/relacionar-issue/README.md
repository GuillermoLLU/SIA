# relacionar-issue (bridge)

`POST /api/issues/:id/links { with }`: relaciona la issue que se trata con otra de la foto, como padre e hija, y da su familia como queda (`{ family }`, la misma forma que da [ver-issue](../ver-issue/)). Sirve para ver la recurrencia: muchas incidencias con la misma causa cuelgan de una padre.

Quién es la padre lo decide el bridge, con la regla del equipo:

- Si una de las dos ya está en una familia (de Remedy o de SIA), la otra pasa a ser hija de esa misma padre.
- Si ninguna, la padre es la que nació primero (`reported`; a la misma hora, la de código menor).

Solo hay un nivel: una hija no tiene hijas.

| Respuesta | Cuándo |
|---|---|
| 200 `{ family }` | Relacionada |
| 400 «Escribe el código de la incidencia.» | Sin código, o solo con espacios |
| 400 «El código es INC seguido de cifras.» | Otra forma |
| 400 «Una incidencia no se relaciona consigo misma.» | El mismo código que la issue |
| 400 «Esa incidencia no está en la foto.» | La otra no está en la foto |
| 400 «Una incidencia cerrada no se puede relacionar: Remedy no deja modificarla.» | Una de las dos está cerrada (`CLOSED`) |
| 400 «Esa incidencia ya está en la familia.» | Las dos tienen ya la misma padre |
| 400 «Las dos ya tienen familia: no se unen dos familias.» | Cada una tiene la suya |
| 400 «La padre no está en la foto: no se puede saber si está cerrada.» | La padre de la familia ya no está en la foto |
| 400 «La padre está cerrada: Remedy no deja modificarla.» | La padre de la familia está cerrada |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (403 «Esa issue no es tuya.» si no la tiene quien llama); 503 si no responde |

## Cómo se invoca

`rutaRelacionarIssue({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/links`.

## De qué depende

- La base de la instancia (`platform_issue_links` y `platform_link_issues`), por el cliente que le pasa la composición, con el JWT de quien llama. La base comprueba que la issue es de quien llama (la tiene cogida en SIA), que es una de las dos, que la hija no tiene ya padre y que no se forma un segundo nivel. Las relaciones se quedan en SIA: aún no se envían a Remedy.
- Compartido de incidencias: la foto (`compartido/foto.js`), la familia de una issue (`compartido/familia.js`), la forma del id y sus avisos (`compartido/constantes.js`) y si un texto tiene algo escrito (`compartido/con-texto.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa de las issues, que guarda las relaciones mientras corre).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes-reglas.js`: los problemas del código y de las familias y el orden por nacimiento; `ayudantes-enlace.js`: la padre y la hija) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e relaciona dos sueltas y lee la familia desde la padre.

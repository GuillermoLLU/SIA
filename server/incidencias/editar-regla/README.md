# editar-regla (bridge)

`PUT /api/backlog/rules/:id { name, criteria }`: cambia una regla de priorización, también la básica. Las tres de reparto de serie no se cambian: la base lo rechaza con 403. Una regla vale con un nombre de hasta 60 caracteres, sin espacios alrededor, y al menos un criterio, todos del catálogo y sin repetir. La base exige además que el nombre no se repita.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | Cambiada |
| 400 «Ponle un nombre a la regla.» / «El nombre no puede pasar de 60 caracteres.» | El nombre no vale |
| 400 «Añade al menos un criterio.» / «Hay un criterio que no existe.» / «Un criterio no se repite.» | Los criterios no valen |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «no encontrado» | El id no es el de una regla |
| 401 / 403 / 423 | Sin sesión, sin la vista Backlog o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaEditarRegla(platform)`, desde `server/index.js`, que le pasa `PUT /api/backlog/rules/:id`.

## De qué depende

- La base de la instancia (`platform_save_rule`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: los criterios (`compartido/constantes-criterios.js`), si un texto tiene algo escrito (`compartido/con-texto.js`) y el aviso de lo que no se encuentra (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`REGLA_NUEVA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Qué debe cumplir una regla (`ayudantes-regla.js` y sus constantes) está duplicado en [crear-regla](../crear-regla/): solo lo usan las dos.

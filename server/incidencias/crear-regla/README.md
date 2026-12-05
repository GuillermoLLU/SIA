# crear-regla (bridge)

`POST /api/backlog/rules { name, criteria }`: crea una regla de priorización y da su id. Una regla vale con un nombre de hasta 60 caracteres, sin espacios alrededor, y al menos un criterio, todos del catálogo y sin repetir. La base exige además que el nombre no se repita.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | Creada |
| 400 «Ponle un nombre a la regla.» / «El nombre no puede pasar de 60 caracteres.» | El nombre no vale |
| 400 «Añade al menos un criterio.» / «Hay un criterio que no existe.» / «Un criterio no se repite.» | Los criterios no valen |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 401 / 403 / 423 | Sin sesión, sin la vista Backlog o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaCrearRegla(platform)`, desde `server/index.js`, que le pasa `POST /api/backlog/rules`.

## De qué depende

- La base de la instancia (`platform_save_rule`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: los criterios (`compartido/constantes-criterios.js`) y si un texto tiene algo escrito (`compartido/con-texto.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`REGLA_NUEVA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Qué debe cumplir una regla (`ayudantes-regla.js` y sus constantes) está duplicado en [editar-regla](../editar-regla/): solo lo usan las dos.

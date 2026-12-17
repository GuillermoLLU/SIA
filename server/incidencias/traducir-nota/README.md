# traducir-nota (bridge)

`GET /api/issues/:id/translation`: la nota con la que el centro abrió una incidencia de la foto (`notes`), traducida al español, para el «Ver detalle» de las candidatas de los asistentes de recurrencia. Da `{ text, translated }`.

- Cada nota se traduce una sola vez: la traducción se guarda en memoria por issue mientras dure el bridge, y se comparte si se pide otra vez mientras se traduce. Si la nota cambia en la foto, se vuelve a traducir; si una traducción falla, no se guarda y la siguiente petición lo intenta de nuevo.
- Si Copilot no la traduce (sin sesión, sin instalar, a destiempo…), da la nota tal cual con `translated: false`, sin decir el motivo, para no sacar detalles de dentro.
- Sin nota, o solo con espacios, da `{ text: '', translated: false }` sin pedir nada.

| Respuesta | Cuándo |
|---|---|
| 200 `{ text, translated: true }` | Traducida |
| 200 `{ text, translated: false }` | Sin nota, o Copilot no la ha traducido |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaTraducirNota({ foto, traducir })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/translation` con la foto y, en `traducir(texto)`, la traducción con Copilot de [traducir-con-copilot](../../asistente/traducir-con-copilot/), del dominio asistente.

## De qué depende

- Compartido de incidencias: la foto (`compartido/foto.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con su `entorno`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

Guardar cada traducción una vez (`traducciones.js`) lleva unitarias y mutantes; la ruta, unitarias con una traducción falsa, y el e2e pide dos veces la de una incidencia con el bridge de verdad y un Copilot falso propio (`pruebas/copilot-falso.js`, al principio del `PATH`: `copilot` para macOS y Linux y `copilot.cmd` para Windows), que solo se lanza la primera.

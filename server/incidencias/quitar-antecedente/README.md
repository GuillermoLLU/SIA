# quitar-antecedente (bridge)

`DELETE /api/issues/:id/backgrounds { background }`: quita el antecedente `background` del grupo de la issue que se trata (de su padre, o de ella misma si va sola), deja en la padre una nota interna [ACT] que lo corrige («Corrección: {antecedente} ya no es antecedente; se quita la relación.») y da su familia como queda (`{ family }`, la misma forma que da [ver-issue](../ver-issue/); `null` si se queda sin hijas ni antecedentes).

| Respuesta | Cuándo |
|---|---|
| 200 `{ family }` | Quitado |
| 400 «Ese antecedente no existe.» | Sin antecedente, o con uno que no es un código de issue |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (403 «Esa issue no es tuya.» si no la tiene quien llama; «Ese antecedente no está en el grupo.» si ese grupo no lo tiene); 503 si no responde |

## Cómo se invoca

`rutaQuitarAntecedente({ foto, platform })`, desde `server/index.js`, que le pasa `DELETE /api/issues/:id/backgrounds`.

## De qué depende

- La base de la instancia (`platform_remove_background`, `platform_issue_links` y `platform_issue_backgrounds`), por el cliente que le pasa la composición, con el JWT de quien llama. La ruta saca de la familia el grupo de la issue (la padre primero y sus hijas, o ella sola) y la base comprueba que la issue es de quien llama y que ella y la padre están en ese grupo, y en la misma operación quita el antecedente y deja la nota [ACT] en la padre.
- Compartido de incidencias: la foto (`compartido/foto.js`), la familia (`compartido/familia.js`), la familia como queda (`compartido/leer-familia.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa de las issues, que empieza con los antecedentes que se le den en `antecedentes`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

Los miembros del grupo (`ayudantes.js`, `miembrosDe`, como en [anotar-antecedentes](../anotar-antecedentes/): solo lo usan las dos, así que cada una lleva el suyo) llevan unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e quita el antecedente de una issue sola y comprueba que se queda sin familia.

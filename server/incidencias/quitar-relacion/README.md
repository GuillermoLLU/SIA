# quitar-relacion (bridge)

`DELETE /api/issues/:id/links { child }`: quitar la relación de la hija `child` con su padre, desde la issue que se trata (la padre o esa hija), que tiene que ser de quien llama.

Las relaciones viven solo en Remedy (el campo `related` de la foto) y SIA aún no escribe allí, así que la relación sigue en la foto hasta que se quite en Remedy: SIA deja una nota interna [ACT] que lo corrige en la hija («Corrección: ya no es hija de {padre}; se quita la relación de recurrencia.») y otra en la padre («Corrección: {hija} ya no es su hija; se quita la relación de recurrencia.»), y da la familia como sigue en Remedy y la relación que falta quitar allí (`{ family, remedy }`; `family`, la misma forma que da [ver-issue](../ver-issue/); `remedy`, `{ parent, child }`).

Qué relación es lo decide `reglas.js` con las relaciones de la foto (`enlacesDe`, del compartido); si la issue no es la padre ni esa hija, o no hay tal relación, da 404 «Esa relación no existe.» sin llegar a la base.

| Respuesta | Cuándo |
|---|---|
| 200 `{ family, remedy }` | Notas dejadas |
| 403 «Esa issue no es tuya.» | Quien llama no la tiene en SIA ni es su responsable en Remedy |
| 404 «Esa relación no existe.» | La issue no es la padre ni esa hija, o no hay tal relación en Remedy |
| 400 «Esa relación no existe.» | Sin hija, o con una que no es un código de issue |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaQuitarRelacion({ foto, platform })`, desde `server/index.js`, que le pasa `DELETE /api/issues/:id/links`.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`), las relaciones de la foto (`compartido/ayudantes-familia.js`, `enlacesDe`), la familia (`compartido/familia.js`), si la issue es de quien llama (`compartido/es-mia.js`), la llamada de la nota (`compartido/llamadas.js`), hacerlas una detrás de otra (`compartido/en-orden.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

Qué relación se quita y sus notas (`reglas.js`) llevan unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e quita una relación de Remedy desde la hija y comprueba las notas y la relación que falta quitar allí.

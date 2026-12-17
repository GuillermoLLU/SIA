# quitar-relacion (bridge)

`DELETE /api/issues/:id/links { child }`: quita la relación hecha en SIA de la hija `child` con su padre, desde la issue que se trata, deja una nota interna [ACT] que lo corrige en la hija («Corrección: ya no es hija de {padre}; se quita la relación de recurrencia.») y en la padre («Corrección: {hija} ya no es su hija; se quita la relación de recurrencia.»), y da su familia como queda (`{ family }`, la misma forma que da [ver-issue](../ver-issue/); `null` si se queda sin ninguna). Las relaciones que vienen de Remedy no se quitan: SIA no escribe en Remedy.

| Respuesta | Cuándo |
|---|---|
| 200 `{ family }` | Quitada |
| 400 «Esa relación no existe.» | Sin hija, o con una que no es un código de issue |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (403 «Esa issue no es tuya.» si no la tiene quien llama; «Esa relación no existe.» si no hay una relación de SIA de esa hija en la que esté la issue); 503 si no responde |

## Cómo se invoca

`rutaQuitarRelacion({ foto, platform })`, desde `server/index.js`, que le pasa `DELETE /api/issues/:id/links`.

## De qué depende

- La base de la instancia (`platform_unlink_issues`, `platform_issue_links` y `platform_issue_backgrounds`), por el cliente que le pasa la composición, con el JWT de quien llama. La base comprueba que la issue es de quien llama y que es la padre o la hija de esa relación, y en la misma operación quita la relación y deja las dos notas [ACT].
- Compartido de incidencias: la foto (`compartido/foto.js`), la familia como queda (`compartido/leer-familia.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa de las issues, que empieza con las relaciones que se le den en `enlaces`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

No toma decisiones propias más allá de validar lo que llega: la ruta lleva unitarias con la base falsa y el e2e quita una relación y comprueba que las dos se quedan sin familia.

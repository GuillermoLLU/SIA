# cambiar-pin

La sección Seguridad de Configuración: poner el PIN del candado o cambiarlo. Cada vez que se abre Configuración, vacía lo escrito y relee del bridge si ya hay PIN, para pedir el actual y titular el botón «Guardar» o «Cambiar PIN». Los campos guardan lo escrito o pegado tal cual, sin cortarlo; al guardar, si el nuevo no son 4 cifras o los dos no coinciden, lo dice y no lo manda. Guardar varias veces seguidas lo manda una sola vez.

## Cómo se invoca

`montarCambiarPin({ api, toast, settings, panel })`, desde `web/src/main.js`. Pinta su marcado en `panel`, el `.settings-pane[data-pane="seguridad"]` de `index.html`, y se cuelga de `settings.onOpen`.

## De qué depende

- Bridge: `GET /api/lock` y `PUT /api/lock/key` ([server/acceso/cambiar-pin](../../../../server/acceso/cambiar-pin/)).
- Compartido de acceso: `sin-repetir.js`.
- Compartido global: `ui/dom.js` (`setStatus`).

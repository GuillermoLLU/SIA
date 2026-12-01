# bloquear

Echa el candado de la pantalla. Si aún no hay PIN, antes pide elegirlo dos veces en el diálogo «Elige tu PIN de bloqueo» y lo manda con la orden de bloquear. Después abre la puerta y, al volver, avisa a quien lo montó. Pulsar varias veces seguidas bloquea una sola vez.

## Cómo se invoca

`montarBloquear({ api, dialogs, puerta, boton, alDesbloquear })`, desde `web/src/main.js`. `boton` es `#lock-btn`, que la barra de arriba pulsa al arrastrar la inicial; `puerta` es la de [desbloquear](../desbloquear/), que llega por la composición.

## De qué depende

- Bridge: `GET /api/lock` y `POST /api/lock/on` ([server/acceso/bloquear](../../../../server/acceso/bloquear/)).
- Compartido de acceso: `digitos`.
- Compartido global: `ui/html.js` (`esc`).

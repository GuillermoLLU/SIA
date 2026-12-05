# bloquear

Echa el candado de la pantalla. Si aún no hay PIN, antes pide elegirlo dos veces en el diálogo «Elige tu PIN de bloqueo»: los campos guardan lo escrito o pegado tal cual y, si falta alguno, dice cuál, y si no son 4 cifras o no coinciden, vuelve a pedirlo con el motivo; si vale, lo manda con la orden de bloquear. Después abre la puerta y, al volver, avisa a quien lo montó. Pulsar varias veces seguidas bloquea una sola vez.

## Cómo se invoca

`montarBloquear({ api, dialogs, puerta, boton, alDesbloquear })`, desde `web/src/main.js`. `boton` es `#lock-btn`, que la barra de arriba pulsa al arrastrar la inicial; `puerta` es la de [desbloquear](../desbloquear/), que llega por la composición.

## De qué depende

- Bridge: `GET /api/lock` y `POST /api/lock/on` ([server/acceso/bloquear](../../../../server/acceso/bloquear/)).
- Compartido global: `ui/sin-repetir.js` (`sinRepetir`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) en las unitarias y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

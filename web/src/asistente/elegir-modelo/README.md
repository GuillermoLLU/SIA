# elegir-modelo (web)

Con qué modelo y esfuerzo va un chat, en dos fichas del pie de la caja, y cómo cambiarlos. La del modelo sale cuando el bridge dice con cuál va; si contesta otro (con «Auto» lo elige Copilot), se añade: «Auto · GPT-6 Luna». La del esfuerzo sale si el modelo admite alguno; sin fijar, «De serie».

Pulsar una ficha abre su menú encima, y lo cierran elegir, pulsar fuera, Escape o volver a pulsarla. Los modelos van por proveedor cuando hay más de uno. Lo elegido se le dice al chat como una orden («/model sol», «/effort high»).

## Cómo se invoca

`crearElegirModelo({ casa, pie, mandar })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. Pinta las fichas en `pie` y el menú en `casa`; `mandar(orden)` se la dice al chat. Devuelve `{ poner, quitar }`: `poner({ model, effort, models, modelVia })` son los que da el bridge.

## De qué depende

- El bridge aplica la orden ([cambiar-modelo](../../../../server/asistente/cambiar-modelo/)) y da los modelos de la cuenta ([arrancar-chat](../../../../server/asistente/arrancar-chat/)).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`), en el e2e.

## Estilos

`elegir-modelo.css`.

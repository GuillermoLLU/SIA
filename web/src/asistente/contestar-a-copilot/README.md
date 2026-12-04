# contestar-a-copilot (web)

La tarjeta de lo que Copilot pregunta o propone y cómo se contesta. Una pregunta lleva sus opciones como botones: pulsar una la contesta. «Ninguna» las descarta y Copilot espera a lo que se escriba. Un plan se aprueba o se rechaza mientras Copilot lo espera.

Se contesta una vez aunque se pulse varias: al contestar, los botones se apagan, salvo que no se haya podido enviar. Ya contestada, dice la respuesta, que se descartó o lo que se decidió, con el detalle plegado. Que un doble clic en «Ver detalle» lo abra o lo cierre una sola vez lo atiende el [hilo](../hilo/), que recibe los clics de la conversación.

## Cómo se invoca

`crearContestar({ pedidos, alElegir, alDecidir, alDescartar, alContestar })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. `pedidos` dice, por el id de cada fila, la petición que Copilot espera; `alElegir(petición, respuestas)`, `alDecidir(petición, sí)` y `alDescartar()` devuelven si se ha enviado. Devuelve `{ html, alPulsar }`, la tarjeta de las filas `pregunta` y `plan` de [hilo](../hilo/).

## De qué depende

- El bridge da la pregunta ([preguntar-a-la-persona](../../../../server/asistente/preguntar-a-la-persona/)) y lo contestado ([contestar-al-chat](../../../../server/asistente/contestar-al-chat/) y [parar-chat](../../../../server/asistente/parar-chat/)), y se lo dice a Copilot.
- Compartido del dominio: `compartido/markdown.js` (`MARKDOWN`) y `markdown.css`.
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`), en el e2e.

## Estilos

`contestar-a-copilot.css`.

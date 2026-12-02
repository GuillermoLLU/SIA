# caja-de-escribir (web)

La caja en la que se escribe a Copilot. Enter o su botón envían lo escrito, sin los espacios del final, y la vacían; Shift+Enter salta de línea, y mientras se compone un carácter Enter no envía. En blanco y sin adjuntos no se envía: lo dice debajo hasta que se escribe o se adjunta algo. Crece con lo escrito hasta 200 px. Si quien la usa dice que no se ha enviado, lo escrito se queda.

Los adjuntos van como fichas encima del texto, con su miniatura si son imágenes o su extensión, y se quitan con su aspa. Al enviar, la ruta de cada uno va en su línea, detrás del texto; solo adjuntos también vale. Escape dos veces seguidas (600 ms) la vacía.

Mientras Copilot trabaja sale Detener, que se pulsa una vez, en lugar de Enviar, o junto a él si hay algo escrito. Cuando Copilot pregunta, invita a contestar. Apagada, dice que el chat ha terminado y no deja escribir ni adjuntar.

## Cómo se invoca

`crearCajaDeEscribir({ casa, alEnviar, alDetener, alAdjuntar })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. La pinta al final de `casa`. `alEnviar(mensaje)` devuelve si se ha enviado. Devuelve `{ adjuntar, borrador, reponer, ocupar, preguntar, apagar, enfocar }`: `adjuntar({ nombre, ruta, url, esImagen })` pone una ficha; `borrador()` da lo escrito con sus adjuntos y `reponer(borrador)` lo pone.

## De qué depende

- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`), en el e2e.

El nombre de un adjunto sin su turno lo quita aquí y en [hilo](../hilo/), cada uno con su copia.

## Estilos

`caja-de-escribir.css`.

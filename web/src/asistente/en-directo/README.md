# en-directo (web)

Lo que Copilot hace ahora, debajo del hilo: lo que va escribiendo, en su burbuja con cursor y su Markdown, o que trabaja, con tres puntos y lo que hace («Abriendo el chat…», «Leyendo la issue…», «Pensando…»). «Pensando…» se deja de decir si calla 1,5 segundos. Mientras pregunta no trabaja: espera. Al responder, lo que escribía se quita; al acabar el turno, también los puntos.

## Cómo se invoca

`crearEnDirecto({ casa, alPintar })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. Pinta al final de `casa` y, cada vez que cambia, llama a `alPintar({ sePuedeParar, preguntando })`. Devuelve `{ trabajar, decir, pensar, escribir, recibir, preguntar, acabar, soltar }`; `soltar` deja de trabajar sin quitar lo escrito, para un chat que ha terminado.

## De qué depende

- El bridge cuenta lo que escribe y piensa ([seguir-el-turno](../../../../server/asistente/seguir-el-turno/)).
- Compartido del dominio: `compartido/markdown.js` (`MARKDOWN`) y `markdown.css`.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`), en el e2e; y del compartido global, `ui/pruebas/constantes-copilot.js` (`ACABADO`, el fin de un turno del Copilot falso).

La burbuja de Copilot se dibuja aquí y en [hilo](../hilo/), cada uno con sus estilos.

## Estilos

`en-directo.css`.

# buscar-en-la-conversacion (web)

⌘F o Ctrl+F abren una barra para buscar en la conversación que se ve, sin distinguir mayúsculas. Empieza por lo que haya seleccionado en ella, si es de una línea. Dice cuántas veces aparece y en cuál se está, o «Nada». Enter y Shift+Enter, o sus flechas, van de una a otra en círculo, despliegan lo que la tape y la dejan a la vista. Escape o su aspa la cierran y devuelven el foco.

No busca en lo que mandan ni en lo que devuelven las herramientas. Cuando la conversación cambia, se vuelve a buscar sin moverse de donde se estaba. Las coincidencias se marcan con los resaltados de CSS, sin tocar lo pintado.

## Cómo se invoca

`crearBusqueda({ casa, hilo, alCerrar })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. Pinta la barra en `casa` y busca en `hilo`. Devuelve `{ repasar, quitar }`.

## De qué depende

- Del navegador: los resaltados de CSS (`CSS.highlights`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat` y `escribir`), en el e2e; y del compartido global, `ui/pruebas/constantes-copilot.js` (`ACABADO`, el fin de un turno del Copilot falso).

## Estilos

`buscar-en-la-conversacion.css`.

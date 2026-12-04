# esconder-la-caja (web)

La caja de escribir y su pie flotan sobre la conversación. Al subir por el hilo más de 36 px seguidos se esconden, y vuelven al acercar el puntero, al enfocarlos, al teclear y al llegar al final. Bajar reinicia lo subido. Mide lo que ocupan, para que el final de la conversación quede libre.

## Cómo se invoca

`esconderLaCaja({ casa, muelle, hilo, alFinal })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. `casa` lleva la clase `tucked` mientras están escondidos y `--dock-h`, lo que ocupan; `alFinal()` dice si el hilo está abajo del todo.

## De qué depende

- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`), en el e2e; y del compartido global, `ui/pruebas/constantes-copilot.js` (`ACABADO`, el fin de un turno del Copilot falso).

## Estilos

`esconder-la-caja.css`.

# datos-de-la-issue (web)

La tarjeta «Datos de la issue» de la pantalla de trabajo, en la columna de la derecha, encima del chat o de las acciones de una pendiente.

- **Desplegada** (como se abre): el título y la rejilla con su estado (desde cuándo o, si está pendiente, a quién espera), la criticidad (y si está priorizada por negocio), el origen (SGA o SISU), el centro, el enlace a Remedy con su número, cuándo se creó y cuánto hace, su categorización (la operacional, con lo que significa al pasar el ratón, y su producto debajo; sin ella, «Sin categorizar»), su ticket de proveedor (tal cual está en Remedy, en una línea y entero al pasar el ratón), cuánto lleva abierta y su último movimiento.
- **Plegada:** una línea con la criticidad, el origen, el centro y el número de Remedy, con el color de la criticidad alta o crítica y el del origen.

Pulsar su cabecera la pliega o la despliega, una sola vez con un doble clic (el segundo clic no cuenta). Al arrancar el chat de la issue se pliega sola, para dejarle sitio.

## Cómo se invoca

`crearDatos(raiz)` devuelve `{ tarjetaHtml(issue, ahora), plegar() }`. La composición (`web/src/main.js`) la usa tal cual al montar la mesa, porque no usa el bridge; le pasa la raíz de la mesa.

- `tarjetaHtml(issue, ahora)`: la tarjeta de la issue que se abre, que le pide [abrir-la-issue](../abrir-la-issue/) y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta en su columna de la derecha.
- `plegar()`: la pliega; se la pasa a [abrir-la-issue](../abrir-la-issue/), que la llama cuando el chat de la issue avisa de que ha arrancado (`chat-open`). Sin la tarjeta en pantalla (si ya se volvió a la mesa), no hace nada.

La feature escucha en la raíz de la mesa el clic en su cabecera. Recogerla entera al ampliar el chat, moverla al abrir la issue y el hueco de la columna cuando está plegada son de la pantalla de trabajo.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): los nombres de los estados, de las criticidades y de los motivos (`constantes.js`), las fechas y cuánto hace (`ayudantes-fechas.js`), lo que significa cada categoría operacional (`ayudantes-categorizacion.js`), la entrada del resumen (`aparecer.css`) y los estilos de la tarjeta (`tarjeta.css`) y de la letra fija de un código (`codigo.css`); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue tuya en el workspace del bridge.

El estado de la issue con desde cuándo y a quién espera (`estadoDe`) es suyo: solo lo usa esta tarjeta.

La lógica pura (`ayudantes-reglas.js`: el estado de la issue) lleva unitarias y mutantes; la de las fechas, en el compartido.

Las pruebas encuentran la cabecera por su `data-keys-toggle` y si está desplegada por su `aria-expanded`. El e2e no mira textos.

## Estilos

`datos-de-la-issue.css`: la tarjeta plegada y desplegada, su cabecera con el título o el resumen y la flecha, la rejilla con cada dato y sus colores, y sin animaciones si se piden menos. La tarjeta (`.iss-card`) y la letra fija del centro (`.iss-code`) vienen del compartido de incidencias (`compartido/tarjeta.css` y `compartido/codigo.css`).

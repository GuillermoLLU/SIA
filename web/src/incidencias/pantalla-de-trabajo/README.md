# pantalla-de-trabajo (web)

La pantalla de trabajo de una issue, la que sale al abrirla desde la mesa:

- **La cabecera:** «Volver al panel», el título en una línea (entero en su `title`) y las acciones que le dan.
- **Las pestañas** Detalle, Seguimiento (con cuántas notas hay), Categorización y Relacionadas (con cuántas hay del mismo centro, si hay alguna), cada una con su panel; solo el de la elegida está a la vista. Sale en Detalle, salvo si se vuelve a abrir la misma issue: entonces sigue en la pestaña en que se dejó.
- **A la derecha:** la tarjeta de datos y, debajo, el chat de la issue con su botón de ampliar o, si espera a un tercero, sus acciones grandes.

Ampliar el chat le da toda la zona de trabajo: el panel de las pestañas se encoge hasta desaparecer y la tarjeta de datos se recoge desde su alto hasta cero; pulsarlo otra vez lo devuelve todo, y el botón dice en cada momento qué hará. Al abrir la issue, y al volver a Issues con ella abierta, sus cajas entran en cascada durante un segundo (sin animación si se piden menos).

## Cómo se invoca

`crearPantalla(raiz, { alEnsenarSeguimiento, alEnsenarCategorizacion, alVolver })` devuelve `{ abrir(partes), volverAEntrar(), huecoDelChat() }`. La composición (`web/src/main.js`) la usa tal cual al montar la mesa, porque no usa el bridge; le pasa la raíz de la mesa, la de Seguimiento que mide sus notas y baja al final (`alEnsenarSeguimiento`), la de Categorización que la carga ([categorizar-issue](../categorizar-issue/), `alEnsenarCategorizacion`) y lo que hace al volver al panel (`alVolver`: pintar la mesa arriba del todo).

- `abrir({ issue, delMismoCentro, pestanaDeSeguimiento, seguimiento, barra, datos, detalle, categorizacion, relacionadas, cabecera, grandes })`: pinta la pantalla en la raíz con lo que [abrir-la-issue](../abrir-la-issue/), a la que se la pasa, le pide a cada feature: la conversación y su pestaña ([ver-seguimiento](../ver-seguimiento/)), la barra de escribir ([escribir-nota](../escribir-nota/)), la tarjeta de datos ([datos-de-la-issue](../datos-de-la-issue/)), el Detalle ([detalle-de-la-issue](../detalle-de-la-issue/)), lo que ya tiene de categorización ([categorizar-issue](../categorizar-issue/)), las Relacionadas ([ver-relacionadas](../ver-relacionadas/)) y la cabecera y las grandes ([acciones-de-la-issue](../acciones-de-la-issue/)). Si sale en Seguimiento, avisa con `alEnsenarSeguimiento`, y si sale en Categorización, con `alEnsenarCategorizacion`.
- `volverAEntrar()`: la mueve otra vez en cascada; lo llama el panel de la mesa ([ver-la-mesa](../ver-la-mesa/)) al volver a Issues con la issue abierta.
- `huecoDelChat()`: el hueco donde abrir-la-issue monta el chat de la issue ([chat-de-issue](../../asistente/chat-de-issue/)); si espera a un tercero, no hay.

La feature escucha en la raíz de la mesa los clics en sus pestañas (y avisa con `alEnsenarSeguimiento` o `alEnsenarCategorizacion` cada vez que enseña Seguimiento o Categorización, `ayudantes-aviso.js`), en ampliar el chat y en «Volver al panel». Recoger la tarjeta de datos al ampliar el chat (`.iss-keys`), mover en cascada lo que le dan al abrirla (la tarjeta de datos, las acciones de la cabecera y las grandes) y estrechar su columna cuando la tarjeta está plegada son suyos, por las clases de esas piezas.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): la entrada de lo que aparece (`aparecer.css`) y los estilos de la tarjeta (`tarjeta.css`).
- Compartido global: `ui/html.js` (`esc`); los botones (`.lab-btn`) y la entrada de las cajas (`ai-in`), de `style.css`.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue tuya en el workspace del bridge.

Las notas de Remedy del panel del Backlog son del panel de una issue del Backlog ([ver-issue-del-backlog](../ver-issue-del-backlog/)).

La lógica pura (`ayudantes-reglas.js`: en qué pestaña sale) y la pantalla que pinta (`ayudantes-vista.js`) llevan unitarias y mutantes; las pestañas, ampliar el chat, volver y la entrada, unitarias con el DOM simulado y el e2e.

Las pruebas encuentran la pantalla y el hueco del chat por su marca `data-marca` (`pantalla-de-trabajo`, `hueco-del-chat`), las pestañas y sus paneles por su `data-wtab` y su `data-wpanel`, ampliar el chat por su `data-chat-expand` y volver por su `data-back`. El e2e no mira textos.

## Estilos

`pantalla-de-trabajo.css`: la pantalla, que llena la ventana con 16 px entre las cajas (y más margen en pantallas estrechas o con la barra de arriba flotando); la cabecera con su título centrado; las pestañas y sus paneles; la columna de la derecha; el chat con su botón de ampliar y la pantalla con el chat ampliado; la entrada en cascada; y todo en una columna en pantallas estrechas. La página es suya (`.iss-work-page`): no usa la de la mesa (`.iss-page`), porque las dos la refinan con la misma especificidad y la de una pisaría a la otra. La caja (`.iss-card`) viene del compartido de incidencias (`compartido/tarjeta.css`).

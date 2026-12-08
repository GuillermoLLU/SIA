# escribir-nota (web)

La barra de escribir una nota, abajo en la pestaña Seguimiento de la pantalla de trabajo de una issue: quién la verá, su etiqueta, el texto y Enviar.

- **Quién la verá:** un menú con Privada (solo tú), Interna (el equipo, la de serie) y Pública (también el centro). Con Pública, el botón se pone en negro y sale encima el aviso de que la verá el centro cuando SIA envíe por SIGLO; de momento se guarda en SIA como pública.
- **La etiqueta:** opcional, un menú con las del método del equipo en Remedy que se escriben a mano (Situación inicial, Análisis, Diagnóstico, Actualización e Información y, solo en una crítica, Incidente mayor y Servicio restablecido), con su código a la derecha. Las que deja solo SIA (recurrencia, antecedentes, escalado y resolución) no salen: el bridge tampoco las admite. La elegida sale en una ficha junto al texto, con su botón para quitarla.
- **Los menús:** se abren y se cierran con su botón, de uno en uno y una sola vez con un doble clic (el segundo clic no cuenta); elegir cierra el menú y vuelve al texto; un clic fuera de ellos o Escape los cierra.
- **El texto:** crece al escribir hasta 160 px y después hace scroll.

Intro envía (Mayúsculas e Intro salta de línea) y Enviar también: está siempre encendido. Sin nota, o solo con espacios, dice encima que falta y no envía; escribir quita el aviso. Mientras envía, Enviar se apaga y la barra no vuelve a enviar, así que la nota sale una sola vez aunque se pulse o se dé a Intro varias veces. Si el bridge la guarda, la barra se vacía y vuelve a Interna y sin etiqueta (para no mandar la siguiente pública sin querer), Seguimiento se pone al día y avisa «Nota añadida.» («Nota añadida, también en Remedy.» si llegó a Remedy, o el aviso del bridge si Remedy no la aceptó); si con ella la issue pasó a En curso en Remedy (la situación inicial de una Asignada), en lugar de Seguimiento se relee la issue entera y avisa «Nota añadida en Remedy: la incidencia pasa a En curso.»; si no, avisa con su motivo (por ejemplo, más de 4.000 caracteres), conserva lo escrito y vuelve a encender Enviar.

## Cómo se invoca

`crearEscritura(raiz, { api, avisar, alAnotar, alEmpezar })` devuelve `{ barraHtml(issue) }`. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge, y le pasa la raíz de la mesa, su aviso y, en `alAnotar`, cómo poner al día Seguimiento y, en `alEmpezar(id)`, cómo volver a abrir la issue ([abrir-la-issue](../abrir-la-issue/)) cuando ha cambiado en Remedy. La pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta, bajo la conversación, la barra que [abrir-la-issue](../abrir-la-issue/), a la que se la pasa, pide a `barraHtml(issue)` con la issue que abre, cuyo id lleva la barra consigo y cuya criticidad decide sus etiquetas; la feature escucha en la raíz de la mesa lo que se pulsa, se teclea, se escribe y se envía en ella.

## De qué depende

- El bridge: `POST /api/issues/:id/notes` ([anotar-issue](../../../../server/incidencias/anotar-issue/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): quién ve una nota y sus iconos, la flecha de desplegar, las etiquetas del método, la nota en el bridge (`ayudantes-bridge.js`) y la entrada de un menú (`menu.css`); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Compartido global: `ui/html.js` (`esc` y `svg`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge, y `ayudantes-marcas.js`.

Las pruebas encuentran cada pieza por su marca `data-marca` (`la-nota`, `enviar-la-nota`, `error-de-la-nota`) o por los `data-*` de la barra, sus menús, sus opciones y su ficha; el aviso de la app, por la suya (`aviso`). El e2e no mira textos. La altura del texto la simulan las unitarias, porque el DOM simulado no mide.

## Estilos

`escribir-nota.css`: la barra, el botón de quién la verá (en negro con Pública), la ficha de la etiqueta, el texto, el botón de etiquetas, Enviar, el aviso de pública, el de lo que falta y los dos menús, encima de la barra. La entrada de los menús (`nt-menu-in`) viene del compartido de incidencias (`compartido/menu.css`).

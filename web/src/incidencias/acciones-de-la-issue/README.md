# acciones-de-la-issue (web)

Las acciones de la pantalla de trabajo de una issue, según de quién es y su estado:

- **Sin esperar a nadie:** en la cabecera, Resolver y Escalar a la vista y el resto en «Otras acciones»: hablar con el centro (Llamada y Contactar con el centro), abrir un WAR-ROOM si es crítica, y si es tuya en SIA, dividirla, traspasarla y devolverla a la cola. Cada grupo va separado por una línea y cada una lleva su icono y su nombre.
- **Pendiente de un tercero:** en la cabecera, a quién está escalada (al tercero de su motivo; si no lo dice, su motivo, o solo «Escalada») y desde cuándo (su último paso a Pendiente o, sin él, su último cambio) y, si es tuya, Resolver a su lado (cuando el tercero ya la ha solucionado), con hablar con el centro en «Otras acciones». En lugar del chat, sus acciones grandes: Reclamar respuesta, con los días que lleva sin moverse en su color (hasta 2 bien, de 3 a 6 se alarga y desde 7 hay que mirarla), y Traspasar si es tuya o Reasignar si es de otro.
- **Pendiente con su Jira resuelto** (según el vigía de los Jira): en la cabecera, además, la etiqueta «ERA-1 resuelto el …»; y, si es tuya, sus grandes son Establecer diagnóstico y Reabrir escalado ([jira-resuelto](../jira-resuelto/)), resaltadas; si es de otro, Reasignar.

«Otras acciones» se abre y se cierra con su botón, una sola vez con un doble clic (el segundo clic no cuenta); pulsar fuera, elegir una de sus acciones o Escape lo cierra, pero no apretar dentro de él y soltar fuera, como al arrastrar. Al pulsar una acción, su botón se apaga hasta que la ventana se abre, así que se abre una sola aunque se pulse varias veces (y la mesa no cierra la ventana recién abierta con el segundo clic de un doble clic, que cae ya en su fondo); si no se puede abrir, avisa en rojo con su motivo y vuelve a encender el botón. Devolver a la cola no la pide: la atiende [devolver-a-la-cola](../devolver-a-la-cola/) por su `data-release`.

## Cómo se invoca

`crearAcciones(raiz, { avisarDelFallo, alElegir })` devuelve `{ cabeceraHtml(issue, mia), cabeceraEscaladaHtml(issue, mia), grandesHtml(issue, ahora, mia) }`. La composición (`web/src/main.js`) la usa tal cual al montar la mesa, porque no usa el bridge; le pasa la raíz de la mesa, su aviso de fallos y cómo abrir la ventana de cada acción (`alElegir(clave)`, el `elegir` de [abrir-las-acciones](../abrir-las-acciones/), que abre Resolver, Escalar, Dividir, la Llamada, Contactar, Reclamar, Establecer diagnóstico, Reabrir escalado, Traspasar, Reasignar o avisa de que el WAR-ROOM aún no está).

Al abrir una issue, [abrir-la-issue](../abrir-la-issue/), a la que se las pasa, le pide la cabecera (`cabeceraHtml` o, si está pendiente, `cabeceraEscaladaHtml`) y, si está pendiente, las grandes (`grandesHtml`), y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) las pinta: la cabecera junto al título y las grandes en el sitio del chat. La feature escucha en la raíz de la mesa dónde se aprieta y los clics en «Otras acciones», fuera de él y en cada acción.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): los nombres de los motivos (`constantes.js`), la fecha (`ayudantes-fechas.js`) y los estilos de la tarjeta (`tarjeta.css`) y de la entrada de un menú (`menu.css`); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Compartido global: `ui/html.js` (`esc` y `svg`) y `ui/dialog.js` (`onEscape`, para cerrar el menú con Escape).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado y las teclas) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue crítica tuya y otra pendiente en el workspace del bridge y da la crítica por cogida con `cogidas`.

Los días sin moverse son copia de los de [seguir-escalados](../seguir-escalados/), y a quién espera según el motivo (`TERCERO`), de lo que usa [reclamar-respuesta](../reclamar-respuesta/), que lleva su copia.

La lógica pura (`ayudantes-reglas.js`: qué acciones tiene, si su Jira está resuelto, cómo se agrupan en el menú, a quién está escalada, desde cuándo y los días sin moverse) lleva unitarias y mutantes; la de la fecha, en el compartido; lo demás, unitarias de lo que pinta y de cómo se abre el menú y se pide cada acción. La de Escape va en su propio fichero (`escape.test.js`), porque `onEscape` escucha en el primer documento que ve.

Las pruebas encuentran el menú por su `data-more`, cada acción por su `data-act` o su `data-release` y las ventanas de Escalar, Contactar y Reclamar por su marca `data-marca` (`ventana-de-escalar`, `ventana-del-contacto` y `ventana-de-la-reclamacion`). El e2e no mira textos.

## Estilos

`acciones-de-la-issue.css`: las acciones de la cabecera, «Otras acciones» con su botón, su flecha y su menú (sin animación si se piden menos), la etiqueta de escalada y la de su Jira resuelto, y las acciones grandes de una pendiente con los días sin moverse en su color (resaltadas si su Jira está resuelto). Dónde va la cabecera y cómo entra al abrir la issue son de la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)). La tarjeta de las grandes (`.iss-card`) y la entrada del menú (`nt-menu-in`) vienen del compartido de incidencias (`compartido/tarjeta.css` y `compartido/menu.css`).

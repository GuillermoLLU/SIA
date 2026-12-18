# detalle-de-la-issue (web)

La pestaña Detalle de la pantalla de trabajo de una issue, la que sale al abrirla:

- **Lo que dice el centro**, con la fecha en que se reportó; sin descripción, «Sin descripción.».
- **La resolución en Remedy**, solo si la trae.
- **La ficha:** categoría; el tipo de incidencia solo después de resolverla en SIA, con la categoría de cierre confirmada (el aviso de cambiarla también en Remedy lo da Resolver al resolver); grupo, responsable (el técnico que la tiene cogida en SIA, que da el bridge en `claimedBy`; «Nadie en SIA» si no la tiene nadie, aunque tenga responsable en Remedy), cuándo se reportó, su último cambio y, si lo tiene, el ticket del proveedor.

No enseña el historial de estados de Remedy: la persona decidió quitarlo del ticket.

## Cómo se invoca

`detalleHtml(issue)` devuelve el contenido de la pestaña. La composición (`web/src/main.js`) la usa tal cual al montar la mesa, porque no usa el bridge ni escucha nada; se la pasa a [abrir-la-issue](../abrir-la-issue/), que la llama al abrir una issue, y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta lo que devuelve dentro del panel de la pestaña. Las pestañas y su panel son de la pantalla de trabajo.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): la fecha (`ayudantes-fechas.js`) y los estilos de los subtítulos (`subtitulo.css`) y de la caja de un texto largo (`caja-de-texto.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una issue con otro responsable en Remedy, cogida por ti en SIA, en el workspace del bridge.

No toma decisiones propias, así que no lleva lógica pura ni mutantes; la fecha la da el compartido; lo que pinta lleva unitarias.

Las pruebas encuentran el responsable y el tipo de incidencia por su marca `data-marca` (`responsable` y `tipo-de-incidencia`) y la pestaña por su `data-wpanel`. El e2e, como prueba de la pieza dueña, comprueba el nombre del responsable y, en la issue resuelta, que la base falsa devuelve la categoría confirmada (`SIA_E2E_CIERRE`).

## Estilos

`detalle-de-la-issue.css`: la lista de la ficha, en una columna en pantallas estrechas. La lista de la ficha (`.iss-kv`) la usa también el panel del Backlog ([ver-issue-del-backlog](../ver-issue-del-backlog/)), que lleva su copia; ninguno de los dos la refina, así que las copias no se pisan. Los subtítulos (`.iss-sub` con `.iss-low`) y las cajas de texto (`.iss-notes`) vienen del compartido de incidencias (`compartido/subtitulo.css` y `compartido/caja-de-texto.css`).

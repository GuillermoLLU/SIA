# detalle-de-la-issue (web)

La pestaña Detalle de la pantalla de trabajo de una issue, la que sale al abrirla:

- **Lo que dice el centro**, con la fecha en que se reportó; sin descripción, «Sin descripción.».
- **La resolución en Remedy**, solo si la trae.
- **La ficha:** categoría; el tipo de incidencia solo después de resolverla en SIA, con la categoría de cierre confirmada y el aviso de cambiarla también en Remedy, porque SIA aún no la envía (`constantes.js`); grupo, responsable en Remedy («Nadie en Remedy» si no lo tiene), cuándo se reportó, su último cambio y, si lo tiene, el ticket del proveedor.
- **El historial:** cada cambio de estado de Remedy con su hora, de qué estado a cuál (solo el nuevo si no había otro o no cambia); sin cambios, lo dice.

## Cómo se invoca

`detalleHtml(issue)` devuelve el contenido de la pestaña. La composición (`web/src/main.js`) la usa tal cual al montar la mesa, porque no usa el bridge ni escucha nada; se la pasa a [abrir-la-issue](../abrir-la-issue/), que la llama al abrir una issue, y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta lo que devuelve dentro del panel de la pestaña. Las pestañas y su panel son de la pantalla de trabajo.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): los nombres de los estados (`constantes.js`), la fecha (`ayudantes-fechas.js`) y los estilos de los subtítulos (`subtitulo.css`) y de la caja de un texto largo (`caja-de-texto.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una issue tuya con dos cambios de estado en el workspace del bridge.

La lógica pura (`ayudantes-reglas.js`: el nombre de un estado) lleva unitarias y mutantes; la de la fecha, en el compartido; lo demás, unitarias de lo que pinta.

Las pruebas encuentran el historial, el tipo de incidencia y su aviso por su marca `data-marca` (`historial`, `tipo-de-incidencia` y `cambiar-en-remedy`) y la pestaña por su `data-wpanel`. El e2e de la issue resuelta deja la categoría confirmada en la BBDD local del bridge antes de arrancarlo.

## Estilos

`detalle-de-la-issue.css`: la ficha y el historial en dos columnas (una sola en pantallas estrechas), el aviso de cambiar el tipo de incidencia en Remedy debajo de él (`.iss-remedy`), y cada paso del historial con su hora. La lista de la ficha (`.iss-kv`) la usa también el panel del Backlog ([ver-issue-del-backlog](../ver-issue-del-backlog/)), que lleva su copia; ninguno de los dos la refina, así que las copias no se pisan. Los subtítulos (`.iss-sub` con `.iss-low`) y las cajas de texto (`.iss-notes`) vienen del compartido de incidencias (`compartido/subtitulo.css` y `compartido/caja-de-texto.css`).

# detalle-de-la-issue (web)

La pestaña Detalle de la pantalla de trabajo de una issue, la que sale al abrirla:

- **Lo que dice el centro**, con la fecha en que se reportó; sin descripción, «Sin descripción.».
- **La resolución en Remedy**, solo si la trae.
- **La ficha:** categoría, grupo, responsable en Remedy («Nadie en Remedy» si no lo tiene), cuándo se reportó, su último cambio y, si lo tiene, el ticket del proveedor.
- **El historial:** cada cambio de estado de Remedy con su hora, de qué estado a cuál (solo el nuevo si no había otro o no cambia); sin cambios, lo dice.

## Cómo se invoca

`detalleHtml(issue)` devuelve el contenido de la pestaña. La composición (`web/src/main.js`) se la da tal cual a la mesa (`web/src/issues/issues-view.js`, aún sin migrar), porque no usa el bridge ni escucha nada; la mesa la llama al abrir una issue y la pantalla de trabajo (`web/src/issues/work-screen.js`) pinta lo que devuelve dentro del panel de la pestaña. Las pestañas y su panel son de la pantalla de trabajo.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): la fecha (`ayudantes-fechas.js`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una issue tuya con dos cambios de estado en el workspace del bridge.

Los nombres de los estados (`constantes.js`) son copia de `web/src/issues/format.js`, que la mesa y el Backlog siguen usando, y los usa también [datos-de-la-issue](../datos-de-la-issue/), con su copia.

La lógica pura (`ayudantes-reglas.js`: el nombre de un estado) lleva unitarias y mutantes; la de la fecha, en el compartido; lo demás, unitarias de lo que pinta.

Las pruebas encuentran el historial por su marca `data-marca` (`historial`) y la pestaña por su `data-wpanel`. El e2e no mira textos.

## Estilos

`detalle-de-la-issue.css`: la ficha y el historial en dos columnas (una sola en pantallas estrechas), y cada paso del historial con su hora. Ya no están en `web/src/issues/issues.css`. Los subtítulos (`.iss-sub` con `.iss-low`), las cajas de texto (`.iss-notes`) y la lista de la ficha (`.iss-kv`) son copia de `issues.css`, porque los usan también el Backlog y la Llamada de un centro; van en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, mandan los suyos y una copia no la pisa.

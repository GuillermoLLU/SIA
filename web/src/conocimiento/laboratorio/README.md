# laboratorio (web)

Configuración → Skills: el catálogo de las skills y, a pantalla completa, el editor de una.

El catálogo enseña «+ Nueva skill», los borradores de este equipo y las skills publicadas que gestiona quien lo usa, con su categoría, su proyecto («Común» si no tiene, «proyecto eliminado» si ya no existe) y si está apagada. Al entrar pinta la última copia, que guarda en este navegador, y la pone al día; si no se puede leer, lo dice y deja la copia. Sin el Laboratorio, lo explica. «Actualizar» baja las skills a este equipo, pone al día la paleta y el catálogo, una sola vez aunque se pulse varias.

El editor abre una skill con sus ficheros en pestañas y su visibilidad. Una común publicada es de solo lectura para quien no es el dueño. Crear una pide un id que no sea ya de otra del catálogo; sin él, lo dice, como sin la ruta de un fichero nuevo. Los ficheros se añaden y se quitan, menos `SKILL.md`. Guardar deja un borrador en este equipo; Publicar enseña qué va y adónde, la publica para el equipo y quita su borrador; Eliminar borra el borrador o, si no lo es, la publicada, para todos. El bridge valida lo que se manda y su motivo sale en un aviso, con lo escrito intacto.

Lo que toca una skill va por un solo turno: mientras se guarda, se publica, se borra o se abre una, las demás acciones sobre skills no empiezan. Solo esperan volver y, si no se está abriendo ya una, abrir otra o crearla, y solo un gesto a la vez. «Actualizar» va aparte. Volver no hace nada si entretanto se ha cerrado o se ha abierto otra. Lo escrito mientras tanto sigue siendo un cambio sin guardar. Volver o abrir otra con cambios sin guardar lo pregunta antes; si no se confirma, se sigue en el editor con lo escrito. Si se escribe en la abierta mientras carga otra, esa otra ya no se abre. Al acabar de borrar, solo vuelve al catálogo si el editor es lo que se ve.

Los proyectos llegan con la huella de su token, que es lo que se manda al publicar; la pantalla nunca recibe el token.

## Cómo se invoca

`montarLaboratorio({ api, dialogs, permisos, alActualizar, alAbrir, alVolver })`, desde `web/src/main.js`, sobre el editor (`#view-lab`) y el catálogo (`#lab-catalog`) de `index.html`. `permisos()` da lo que abre la clave de poder; `alActualizar(skills)`, las de la paleta; `alAbrir` y `alVolver` enseñan el editor y el catálogo. Devuelve `{ mostrar, alRevisarPermisos }`: `mostrar` pinta la copia y la pone al día, al entrar en Skills; `alRevisarPermisos({ quiet, changed, lab })`, tras cada revisión de los permisos, solo la pone al día si fue una automática, han cambiado y sigue teniendo el Laboratorio.

## De qué depende

- El bridge: `GET /api/skills`, `GET /api/skills/:id`, `POST /api/skills/publish`, `POST /api/skills/refresh` y `DELETE /api/skills/:id` ([listar-skills](../../../../server/conocimiento/listar-skills/), [ver-skill](../../../../server/conocimiento/ver-skill/), [publicar-skill](../../../../server/conocimiento/publicar-skill/), [refrescar-skills](../../../../server/conocimiento/refrescar-skills/) y [borrar-skill](../../../../server/conocimiento/borrar-skill/)), `GET /api/groups` ([listar-visibilidades](../../../../server/conocimiento/listar-visibilidades/)) y `/api/drafts` ([listar-borradores](../../../../server/conocimiento/listar-borradores/), [ver-borrador](../../../../server/conocimiento/ver-borrador/), [guardar-borrador](../../../../server/conocimiento/guardar-borrador/) y [borrar-borrador](../../../../server/conocimiento/borrar-borrador/)), por el cliente que le pasa la app.
- Del navegador: `localStorage`, para la última copia del catálogo.
- Compartido global: `ui/html.js` (`esc` y `svg`), `ui/dom.js` (`emptyState`), `ui/picker.js` (`pickerHtml` y `pickClick`) y `ui/sin-repetir.js` (`sinRepetir`); y, solo en las pruebas, `ui/api.js` (`createApi`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes, que da la base en uso con sus tablas y los proyectos asignados) en los e2e, que además ponen un saludo del chat y unos permisos falsos para ver la paleta y el refresco.

En las unitarias, `pruebas/ayudantes.js` pone unos diálogos que responden lo que diga la prueba, un `localStorage` en memoria y respuestas del bridge retenidas hasta que se sueltan.

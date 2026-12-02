# gestionar-enlaces (web)

Configuración → la columna Enlaces: los enlaces rápidos de los proyectos que ve quien la usa. Al aparecer, y al abrir Configuración con ella a la vista, pide los proyectos que ve y los enlaces, y pinta cada uno con su imagen o su inicial (el primer carácter que se ve, entero aunque sea un emoji), su título y su proyecto («Sin conocimiento» si no es de los que ve); sin enlaces, lo dice, y si no se pueden cargar, dice el motivo. El botón de actualizar recarga una sola vez aunque se pulse varias.

Pulsar un enlace lo abre en otra pestaña sin darle acceso a esta (`noopener`). Si tiene notas, su botón las abre en una ventana con un Markdown mínimo (títulos, código, negrita, listas y párrafos), escapadas antes; la ventana se cierra con la X o pulsando fuera de ella, no al pulsar dentro aunque se suelte fuera.

Con permiso para editar salen «Añadir enlace» arriba, si hay algún proyecto que se vea, y un lápiz en cada enlace. El editor ocupa la columna: el conocimiento con su selector (si el del enlace ya no se ve, pide elegir uno), el título, la URL, las notas y la imagen. La imagen se encoge en el navegador a 256 px de lado mayor, en WebP, solo si así pesa menos; si no, o si no se puede dibujar, se queda la original. Guardar manda lo escrito una sola vez aunque se pulse varias: si el bridge lo guarda, cierra el editor y recarga la lista, y si no, dice su motivo y deja lo escrito. El título no se corta al escribir: el límite, los repetidos y el resto de reglas los valida el bridge. Eliminar pide confirmarlo con su título, una sola vez aunque se pulse varias. Al perder el permiso para editar, o al ocultarse la columna, el editor se cierra.

## Cómo se invoca

`montarGestionDeEnlaces({ api, dialogs, settings })`, desde `web/src/main.js`, sobre la columna de Configuración de `index.html` (`#settings-links`, la ventana `#link-notes-*` y el editor `#link-edit` con sus `#link-f-*`). Devuelve `{ show(visible, puedeEditar) }`, que la app llama cada vez que cambian los permisos: la columna sale con la vista Enlaces y el lápiz con la clave de poder que deja editarlos.

## De qué depende

- El bridge: `GET /api/access/projects` (los proyectos que ve quien llama, de [listar-proyectos-visibles](../../../../server/conocimiento/listar-proyectos-visibles/)) y `GET`, `POST /api/links`, `PUT` y `DELETE /api/links/:id` ([listar-enlaces](../../../../server/conocimiento/listar-enlaces/), [crear-enlace](../../../../server/conocimiento/crear-enlace/), [editar-enlace](../../../../server/conocimiento/editar-enlace/) y [borrar-enlace](../../../../server/conocimiento/borrar-enlace/)), por el cliente que le pasa la app.
- Del navegador: `FileReader`, `Image` y el lienzo (`canvas`) para encoger la imagen.
- Compartido global: `ui/html.js` (`esc` y `svg`), `ui/picker.js` (`pickerHtml` y `pickClick`) y `ui/sin-repetir.js` (`sinRepetir`); y, solo en las pruebas, `ui/api.js` (`createApi`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes, que da la base en uso con sus tablas y los proyectos asignados) en el e2e.

En las unitarias, el DOM simulado no dibuja imágenes: `pruebas/ayudantes.js` sustituye `Image`, `FileReader` y el lienzo por unos falsos que apuntan lo que se les pide. El e2e lo hace con el navegador de verdad.

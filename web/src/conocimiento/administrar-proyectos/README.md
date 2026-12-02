# administrar-proyectos (web)

Configuración → Administración: los proyectos de la base de conocimiento en uso. Al entrar en la caja pide la lista y la pinta con las entradas de cada proyecto; sin proyectos, lo dice. Crear manda el nombre tal cual se escribe, con el botón o con Enter, y una sola vez aunque se pulse varias mientras se crea; si el bridge lo crea, vacía el campo, recarga la lista y lo avisa, y si no, dice su motivo y deja el nombre escrito (el campo no corta lo que se escribe: el límite y los nombres repetidos los rechaza el bridge). La papelera de cada fila pide confirmarlo, con su nombre y sus entradas, y entonces lo borra y recarga la lista. Al abrir Configuración se borra el aviso que hubiera. La caja solo sale con la Administración abierta (lo decide la app con `GET /api/admin/check`).

## Cómo se invoca

`montarAdministracionDeProyectos({ api, dialogs, toast, settings })`, desde `web/src/main.js`, sobre el panel de Administración de `index.html` (`#project-name`, `#project-add`, `#project-status` y `#project-list`).

## De qué depende

- El bridge: `GET`, `POST /api/admin/projects` y `DELETE /api/admin/projects/:id` ([listar-proyectos](../../../../server/conocimiento/listar-proyectos/), [crear-proyecto](../../../../server/conocimiento/crear-proyecto/) y [borrar-proyecto](../../../../server/conocimiento/borrar-proyecto/)), por el cliente que le pasa la app.
- Compartido global: `ui/html.js` (`esc`, `TRASH_ICON`), `ui/dom.js` (`setStatus`) y `ui/sin-repetir.js` (`sinRepetir`); y, solo en las pruebas, `ui/api.js` (`createApi`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes, que da la base en uso) en el e2e.

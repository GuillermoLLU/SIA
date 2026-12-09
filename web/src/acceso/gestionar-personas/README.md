# gestionar-personas

La pantalla Equipo, en Configuración, para quien tiene la vista Personas. Tiene dos niveles. La lista del equipo es solo para leer: buscador por nombre o email, un filtro (todas, uno por rol, personalizadas, sin conocimiento y desactivadas) y una fila por persona con su rol, su regla de priorización, sus proyectos y si puede entrar. Pulsar a alguien abre su ficha, que ocupa la caja.

En la ficha se editan en borrador su rol, su regla, su acceso, sus vistas y sus proyectos, y se guardan de una vez con «Guardar cambios» (o se descartan). Elegir un rol trae sus vistas y su regla; tocar una vista o la regla la deja personalizada. «Contraseña nueva» la genera en su hueco, se puede escribir, cambiar por otra y copiar, y se guarda con lo demás. Borrar pide escribir su email. Volver con cambios sin guardar pide confirmación. En la ficha propia no se puede cambiar nada. Mientras guarda, da de alta o borra, el botón se apaga, así que pulsarlo varias veces lo hace una sola vez; si el bridge lo rechaza, su motivo sale en la ficha.

El alta es la misma ficha, vacía: nombre, email, rol (Agente si lo hay), regla, una contraseña inicial generada, vistas y proyectos. Al dar de alta, si queda personalizada se le ponen después sus vistas y su regla, y se abre su ficha con el email y la contraseña para copiar. «Roles» abre la pantalla de roles en su hueco.

## Cómo se invoca

`montarGestionPersonas(raiz, { api, me, toast, dialogs, onMetrics, onScreen, montarRoles })` devuelve `{ refresh, reset }`. La monta `web/src/main.js` en `#settings-people` y le pasa el cliente de la API, quién es, el aviso, los diálogos, cómo abrir Métricas del equipo (si también tiene esa vista), cómo decirle a Configuración que entra en una pantalla (para su flecha de volver) y la pantalla de roles ([gestionar-roles](../gestionar-roles/)), que monta en su hueco con lo que ha cargado. `refresh` vuelve a cargar y `reset`, al entrar en Equipo, vuelve a la lista y descarta lo que quedara abierto.

## De qué depende

- Bridge: `GET /api/users` ([listar-personas](../../../../server/acceso/listar-personas/)), `POST /api/users` ([dar-de-alta](../../../../server/acceso/dar-de-alta/)), `PUT /api/users/:id` ([editar-persona](../../../../server/acceso/editar-persona/)), `DELETE /api/users/:id` ([borrar-persona](../../../../server/acceso/borrar-persona/)), `GET /api/users/roles` ([listar-roles](../../../../server/acceso/listar-roles/)) y `GET /api/users/rules` ([listar-reglas](../../../../server/acceso/listar-reglas/)).
- Dato ajeno (conocimiento): la base de conocimiento y sus proyectos (`GET /api/knowledge/base`) y los proyectos de cada persona (`PUT /api/knowledge/people/:id/projects`), con su propio acceso.
- Dato ajeno (priorización): las reglas, solo para elegir la de cada persona por su id y su nombre.
- El catálogo de vistas con sus iconos lo lleva también [gestionar-roles](../gestionar-roles/), con su copia.
- Compartido global: `ui/html.js` (`esc`, `svg`), `ui/initials.js` (`initials`), `ui/picker.js` (`pickerHtml`, `pickClick`) y `ui/time.js` (`ago`); y, solo en las pruebas, `ui/api.js` (`createApi`) y `ui/dialog.js` (`createDialogs`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dialogo.js` (el reposo entre diálogos y sus piezas) y `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

## Estilos

`gestionar-personas.css`: la barra de herramientas, la lista, la ficha (el perfil, la cuenta, las acciones y los permisos), el alta y las cajas de vistas y de proyectos. Las piezas que también usa la pantalla de roles (las cajas de vistas, el mensaje y el botón de borrar) están además en `gestionar-roles.css`.

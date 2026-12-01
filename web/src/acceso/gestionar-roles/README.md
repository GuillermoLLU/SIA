# gestionar-roles

La pantalla Roles de Equipo, en Configuración: la lista de roles, con su icono, sus vistas en una frase, su regla de priorización y cuánta gente lo tiene; y crear, editar y borrar un rol. Administrador sale fijo, con todas las vistas; Administrador y Agente se editan pero no se borran.

Crear y editar abren un panel lateral con el nombre, la regla y las cajas de vistas; uno nuevo parte de Chat y Enlaces rápidos y de la regla básica. El nombre se guarda tal como se escribe, sin espacios alrededor y sin cortarlo: si el bridge lo rechaza (de 1 a 40 caracteres, un nombre repetido), su motivo sale en el panel, que sigue abierto con lo escrito. Mientras guarda, el botón se apaga, así que pulsarlo varias veces guarda una sola. Borrar pregunta en la propia fila cuánta gente se queda con esas vistas y esa regla como personalizadas. Mientras borra, «Borrar rol» se apaga: pulsarlo varias veces lo borra una sola vez. Tras guardar o borrar avisa, con el aviso del bridge si lo trae, y pide recargar la lista.

## Cómo se invoca

`montarGestionRoles(host, { api, toast, state, reload })` devuelve `{ open, paint, close }`. Lo monta la pantalla Equipo ([gestionar-personas](../gestionar-personas/)) en su sección de roles con la función `montarRoles` que le pasa `web/src/main.js`, que añade el cliente de la API. `open` pinta la lista desde cero, `paint` la repinta tras recargar y `close` cierra el panel.

## De qué depende

- Bridge: `POST /api/users/roles` ([crear-rol](../../../../server/acceso/crear-rol/)), `PUT /api/users/roles/:id` ([editar-rol](../../../../server/acceso/editar-rol/)) y `DELETE /api/users/roles/:id` ([borrar-rol](../../../../server/acceso/borrar-rol/)).
- Los roles y las reglas que pinta se los da quien la monta en `state()`: la pantalla Equipo los carga de `GET /api/users/roles` ([listar-roles](../../../../server/acceso/listar-roles/)) y `GET /api/users/rules` ([listar-reglas](../../../../server/acceso/listar-reglas/)) para sus fichas, y `reload()` los vuelve a cargar.
- Dato ajeno (priorización): las reglas, solo para elegir la de cada rol por su id y su nombre.
- El catálogo de vistas con sus iconos es una copia del de `web/src/users/views.js`, como en gestionar-personas.
- Compartido global: `ui/html.js` (`esc`, `svg`, `TRASH_ICON`), `ui/picker.js` (`pickerHtml`) y `ui/dom.js` (`prefersReducedMotion`); y, solo en las pruebas, `ui/api.js` (`createApi`), el cliente que las unitarias le dan como `api`.
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`compartido/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

## Estilos

`gestionar-roles.css`: la lista (`.pp-rs-main`, `.pp-rl*`), el panel lateral (`.pp-drawer*`, con su entrada y salida y sin movimiento si así se prefiere) y las cajas de vistas, el mensaje y el botón de borrar, que también usa la ficha de persona y por eso siguen además en `gestionar-personas.css`.

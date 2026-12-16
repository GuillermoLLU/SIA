# gestionar-personas

La pantalla Equipo, en Configuración, para quien tiene la vista Personas. Tiene dos niveles. La lista del equipo es solo para leer: buscador por nombre o email, un filtro (todas, uno por rol, personalizadas, sin conocimiento y desactivadas) y una fila por persona con su rol, su regla de priorización, sus proyectos y si puede entrar. Pulsar a alguien abre su ficha, que ocupa la caja.

En la ficha se editan en borrador su rol, su regla, su acceso, sus vistas y sus proyectos, y se guardan de una vez con «Guardar cambios» (o se descartan). Elegir un rol trae sus vistas y su regla; tocar una vista o la regla la deja personalizada. «Contraseña nueva» la genera en su hueco, se puede escribir, cambiar por otra y copiar, y se guarda con lo demás. Borrar pide escribir su email. Volver con cambios sin guardar pide confirmación. En la ficha propia no se puede cambiar nada. Mientras guarda, da de alta o borra, el botón se apaga, así que pulsarlo varias veces lo hace una sola vez; si el bridge lo rechaza, su motivo sale en la ficha.

El alta es la misma ficha, vacía: nombre, email, rol (Agente si lo hay), regla, una contraseña inicial generada, vistas y proyectos. Al dar de alta, si queda personalizada se le ponen después sus vistas y su regla, y se abre su ficha con el email y la contraseña para copiar. «Roles» abre la pantalla de roles en su hueco.

En el alta, el nombre se escribe en mayúsculas mientras se teclea, sin mover el cursor, como el asignado de Remedy: la mesa da a cada persona las issues cuyo asignado tiene todas las palabras de su nombre. En la fila de los botones, a la izquierda, un indicador dice si se vincula con alguien de la foto de Remedy:

- sin nombre y primer apellido, lo pide, en gris y sin preguntar;
- mientras se escribe, «Buscando en Remedy…», y pregunta al bridge cuando se deja de escribir (300 ms), una sola vez por lo último escrito; una respuesta que llega después de volver a escribir, o de cerrar el alta y abrir otra, no se pinta;
- con uno, ✓ en verde: vinculado con las issues de Remedy de ese asignado;
- con varios, ! en naranja: hay varias personas con ese nombre, que añada otro apellido, sin decir quiénes;
- sin nadie, ! en naranja: no se vinculará ninguna issue; sin foto cargada, que no se puede comprobar; si el bridge falla, su motivo.

No dice cuántas issues tiene nadie ni bloquea el alta: solo avisa. Repintar el alta (al elegir rol o regla) conserva lo que dice; si no cabe, termina en puntos suspensivos y se lee entero al pasar por encima.

## Cómo se invoca

`montarGestionPersonas(raiz, { api, me, toast, dialogs, onMetrics, onScreen, montarRoles })` devuelve `{ refresh, reset }`. La monta `web/src/main.js` en `#settings-people` y le pasa el cliente de la API, quién es, el aviso, los diálogos, cómo abrir Métricas del equipo (si también tiene esa vista), cómo decirle a Configuración que entra en una pantalla (para su flecha de volver) y la pantalla de roles ([gestionar-roles](../gestionar-roles/)), que monta en su hueco con lo que ha cargado. `refresh` vuelve a cargar y `reset`, al entrar en Equipo, vuelve a la lista y descarta lo que quedara abierto.

## De qué depende

- Bridge: `GET /api/users` ([listar-personas](../../../../server/acceso/listar-personas/)), `POST /api/users` ([dar-de-alta](../../../../server/acceso/dar-de-alta/)), `PUT /api/users/:id` ([editar-persona](../../../../server/acceso/editar-persona/)), `DELETE /api/users/:id` ([borrar-persona](../../../../server/acceso/borrar-persona/)), `GET /api/users/roles` ([listar-roles](../../../../server/acceso/listar-roles/)), `GET /api/users/rules` ([listar-reglas](../../../../server/acceso/listar-reglas/)) y `GET /api/users/remedy?name=` ([comprobar-asignado](../../../../server/acceso/comprobar-asignado/)), para el indicador de Remedy.
- Dato ajeno (conocimiento): la base de conocimiento y sus proyectos (`GET /api/knowledge/base`) y los proyectos de cada persona (`PUT /api/knowledge/people/:id/projects`), con su propio acceso.
- Dato ajeno (priorización): las reglas, solo para elegir la de cada persona por su id y su nombre.
- El catálogo de vistas con sus iconos lo lleva también [gestionar-roles](../gestionar-roles/), con su copia.
- Compartido global: `ui/html.js` (`esc`, `svg`), `ui/initials.js` (`initials`), `ui/picker.js` (`pickerHtml`, `pickClick`) y `ui/time.js` (`ago`); y, solo en las pruebas, `ui/api.js` (`createApi`) y `ui/dialog.js` (`createDialogs`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dialogo.js` (el reposo entre diálogos y sus piezas), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

La lógica pura del indicador (`ayudantes-reglas-vinculo.js`: si hay nombre y apellido y qué dice según lo que responde el bridge) lleva unitarias y mutantes (`pruebas/reglas-vinculo.test.js` y `pruebas/mutantes.js`); el indicador en la pantalla, unitarias con el DOM simulado y el reloj simulado (`pruebas/vinculo.test.js`); y el e2e deja una foto con dos asignados en el workspace del bridge. Las pruebas encuentran cada pieza por su marca `data-marca` (la barra y sus botones, `barra-del-equipo` y `botones-del-equipo`; la cabecera y las filas de la lista, `cabecera-del-equipo` y `fila-de-persona`, con su avatar, su nombre, su regla y su conocimiento; `nadie-coincide`; en la ficha, su perfil, su identidad, su avatar, su nombre, las etiquetas de sus propiedades, el acceso, las acciones, los permisos, las vistas, los proyectos, el aviso de conocimiento, la confirmación del borrado, la contraseña nueva, los datos de acceso y su aviso, y el pie; en el alta, su identidad, la contraseña inicial, el pie y el indicador de Remedy, `vinculo-con-remedy`, con su tono en `data-tono`), los selectores de rol, regla y filtro por la marca de su caja (`rol-del-alta`, `regla-del-alta`, `rol-de-la-ficha`, `regla-de-la-ficha` y `filtro-del-equipo`) y su valor por la opción elegida (`data-pick-opt` con `aria-selected`), y lo demás por los `data-*` de sus botones y campos y por el `data-id` de cada fila. El e2e abre Equipo con las marcas `abrir-configuracion` y `abrir-equipo` (la caja de Equipo de Configuración, en `index.html`) y espera a la respuesta del bridge en lugar de buscar los avisos por su texto. No buscan nada por clase, id ni texto visible.

## Estilos

`gestionar-personas.css`: la barra de herramientas, la lista, la ficha (el perfil, la cuenta, las acciones y los permisos), el alta con el indicador de Remedy en la fila de los botones y las cajas de vistas y de proyectos. Las piezas que también usa la pantalla de roles (las cajas de vistas, el mensaje y el botón de borrar) están además en `gestionar-roles.css`.

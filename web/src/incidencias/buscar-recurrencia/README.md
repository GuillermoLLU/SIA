# buscar-recurrencia (web)

El asistente «Buscar recurrencia» de una incidencia nueva tuya (sin notas del método ni familia), que guía a mano, en tres pasos, la búsqueda de la recurrencia y de los antecedentes. Se abre con el botón «Buscar recurrencia» que pinta [ver-relacionadas](../ver-relacionadas/) en la pestaña Relacionadas (`data-act="recurrence"`), como las demás ventanas de acciones. Al abrirse pide las candidatas al bridge y mientras tanto dice que está buscando; si no llegan, dice por qué.

1. **Grupos existentes:** las padres abiertas de la foto, de cualquier módulo y centro, para elegir una. «Vincular» la vincula: la ventana se cierra, la mesa se pone al día (la issue pasa a quien tiene la padre) y avisa con quién y en qué mesa, y de que el estado en Remedy y la unión al escalado quedan pendientes. Sin elegir ninguna, dice que falta. «Ninguna» pasa al paso 2.
2. **Grupo nuevo:** las abiertas sin familia del mismo módulo, para marcar las del mismo problema, y el problema que comparten. «Crear grupo» lo crea (todas pasan a ti), vuelve a pintar la familia, pone al día Seguimiento, avisa con su padre y en qué mesa, y pasa al paso 3. «No hay recurrencia» deja su nota, vuelve a pintar la familia sin el botón y pasa al paso 3. Qué falta (marcar alguna o escribir el problema) lo dice el bridge.
3. **Antecedentes:** las padres cerradas del mismo centro y módulo, para marcar las que sirven. «Terminar» guarda los marcados y deja su nota en todo el grupo, cierra, vuelve a pintar la familia con sus antecedentes, pone al día Seguimiento y avisa; si en este asistente se creó un grupo y la padre es otra, pone al día la mesa y abre la padre, para trabajar en ella.

Sin candidatas en un paso, lo dice, y en los pasos 1 y 2 no hay Vincular ni Crear grupo. Lo que se guarda va a SIA; la ventana lo recuerda en cada paso. Mientras va una petición, sus botones se apagan y no se repite aunque se pulse varias veces; Cancelar sigue encendido. Si el bridge no lo deja, dice su motivo en la ventana y vuelve a encenderlos; escribir o marcar quita el aviso. Si la ventana se cierra mientras va (Cancelar, Escape o pulsar fuera, que los atiende [abrir-las-acciones](../abrir-las-acciones/)), se termina igual: lo hecho se queda hecho, no se pinta el paso siguiente y, si falla, avisa. Cerrar antes de terminar deja lo hecho; los antecedentes se pueden anotar después desde Seguimiento.

## Cómo se invoca

`crearBusquedaDeRecurrencia(raiz, { api, avisar, alVincular, alCambiar, alAbrirPadre })` devuelve `{ abrir(issue, alCerrar), cerrar() }`. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge y su aviso, y se la da a [abrir-las-acciones](../abrir-las-acciones/) como el asistente `recurrencia`, que la abre con la issue abierta y su forma de cerrarla, y la cierra. Además le pasa:

- `alVincular()`: poner la mesa al día ([ver-la-mesa](../ver-la-mesa/)).
- `alCambiar(id, familia)`: volver a pintar la familia de la issue ([ver-relacionadas](../ver-relacionadas/), `repintar`) y poner al día Seguimiento ([ver-seguimiento](../ver-seguimiento/)).
- `alAbrirPadre(id)`: poner la mesa al día y abrir la padre ([abrir-la-issue](../abrir-la-issue/), `abrir`).

## De qué depende

- El bridge: las candidatas (`GET /api/issues/:id/recurrence`, [buscar-recurrencia](../../../../server/incidencias/buscar-recurrencia/)), vincular (`POST …/recurrence/join`, [vincular-a-grupo](../../../../server/incidencias/vincular-a-grupo/)), crear el grupo (`POST …/recurrence/group`, [crear-grupo](../../../../server/incidencias/crear-grupo/)), sin recurrencia (`POST …/recurrence/none`, [anotar-sin-recurrencia](../../../../server/incidencias/anotar-sin-recurrencia/)) y los antecedentes (`POST …/recurrence/background`, [anotar-antecedentes](../../../../server/incidencias/anotar-antecedentes/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`), los nombres de los estados y de las criticidades (`constantes.js`), el aviso de la ventana (`ayudantes-ventana.js`) y los estilos de la ventana y su formulario (`ventana.css`), de un código (`codigo.css`) y del vacío (`vacio.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una nueva tuya, un grupo abierto de su módulo y otro de otro módulo y centro, una suelta y un grupo cerrado del mismo módulo, y la nueva cogida (`cogidas`).

La lógica pura (`ayudantes-reglas.js`: los avisos y las hijas en texto) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; lo que pinta, unitarias de su texto; los pasos, no repetir, cerrar a medias, Escape y los fallos, unitarias con el DOM simulado; y el e2e recorre de verdad el camino de crear un grupo con antecedentes y el de vincular, con doble clic.

Las pruebas encuentran la ventana, sus botones y sus partes por su marca `data-marca` (`ventana-de-la-recurrencia`, `buscando`, `ninguna`, `vincular`, `sin-recurrencia`, `crear-grupo`, `terminar`, `problema-del-grupo`, `candidatas`, `sin-candidatas`, `error-de-la-recurrencia`), el paso por el `data-paso` de `data-recurrencia`, cada candidata por su `data-candidata` y el aviso de la app por la suya (`aviso`). El e2e no mira textos.

## Estilos

`buscar-recurrencia.css`: el ancho de la ventana, el título y la ayuda de cada paso, el aviso de que busca, la lista de candidatas con la marcada resaltada y el aviso de lo que queda pendiente. El fondo, el formulario, sus campos y su aviso vienen del compartido de incidencias (`compartido/ventana.css`).

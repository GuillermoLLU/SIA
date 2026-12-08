# ver-la-mesa (web)

El panel de la mesa de cada persona, la vista Issues: arriba sus cifras; debajo, a la izquierda, En curso y Resueltas recientes y, a la derecha, Seguimiento; y en su columna de la derecha, Hoy, la Llamada de un centro y el histórico semanal. Ocupa justo la ventana: lo que no cabe se desplaza dentro de su columna; en pantallas estrechas va todo en una columna, con Hoy primero.

- **Sus listas:** reparte tus issues en las que están en curso (Asignadas o En curso, de la que más tiempo lleva a la que menos), las que esperan a un tercero (de la que más tiempo lleva sin moverse a la que menos) y las resueltas (de la última a la primera), y le da a cada pieza las suyas.
- **Sin foto cargada:** «Aún no hay incidencias», de dónde salen y el botón de cargar el CSV (con Remedy conectado, `remedy` de la mesa, se lo dice a cargar-foto, que no lo ofrece; tampoco al pulsar la fecha de los datos).
- **Al entrar en la vista:** la primera vez, cuando llega la mesa; al volver, al momento con lo que ya tenía, y se pone al día por detrás. Las piezas entran en cascada (sin animación si se piden menos). Si se dejó una issue abierta, se vuelve a ella. Si no puede pedirla, dice por qué.
- **Se pone al día sola** cada 15 segundos, solo con la mesa a la vista y en primer plano, y no con una ventana o un selector abiertos ni mientras una pieza está ocupada (eligiendo el CSV o buscando una llamada); si llega lo mismo en el mismo minuto no se repinta, y al repintar no mueve lo que se estaba leyendo. Si falla, se queda como estaba.
- **Al resolver o escalar:** vuelve con lo nuevo, fundiéndose, arriba del todo.
- **Al quedarse un escalado de otro:** con el panel a la vista, se pone al día; con una issue abierta, vuelve a ella con lo que le dan, sin pedir la mesa.

## Cómo se invoca

`crearMesa(raiz, { api, piezas, ocupadas, alPintar, alVolverConLaIssue })` devuelve `{ ensenar(), pintar(), ponerseAlDia(), volverAlPanel(), volverConLoNuevo(alTenerla), dejarPorUnaIssue(), ponerseAlDiaOVolverALaIssue(volver), datos() }`. La composición (`web/src/main.js`) la crea al montar la mesa con:

- `api`: el cliente del bridge de la app (`ui/api.js`), con el que pide la mesa (`GET /api/issues`, [ver-mesa](../../../../server/incidencias/ver-mesa/)).
- `piezas`: lo que pinta cada feature: las cifras ([ver-mis-cifras](../ver-mis-cifras/)), En curso ([ver-en-curso](../ver-en-curso/)), Seguimiento ([seguir-escalados](../seguir-escalados/)), Resueltas ([ver-resueltas](../ver-resueltas/)), Hoy ([ver-mi-dia](../ver-mi-dia/)) con la fecha de los datos y el botón de cargar ([cargar-foto](../cargar-foto/)) y el de coger la siguiente ([coger-siguiente](../coger-siguiente/)), la Llamada de un centro ([atender-llamada](../atender-llamada/)) y el histórico ([ver-mi-historico](../ver-mi-historico/)).
- `ocupadas`: las piezas que, mientras están en uso, no dejan que se ponga al día (cargar-foto eligiendo el CSV y atender-llamada buscando).
- `alPintar`: lo que hay que cerrar antes de pintarla (el chat de la issue, con [abrir-la-issue](../abrir-la-issue/), y la caja de [ver-el-traspaso](../ver-el-traspaso/)).
- `alVolverConLaIssue`: volver a la issue abierta ([pantalla-de-trabajo](../pantalla-de-trabajo/)).

Lo que devuelve lo usa la composición: `ensenar()` al entrar en Issues; `pintar()` al cambiar de pestaña en Seguimiento o al empezar a cargar el CSV; `ponerseAlDia()` tras coger, devolver, traspasar, mirar los Jira o cargar el CSV; `ponerseAlDiaOVolverALaIssue(volver)` al quedarse un escalado de otro ([reasignar-escalado](../reasignar-escalado/)), con cómo volver a abrir la issue; `volverAlPanel()` desde la pantalla de trabajo; `volverConLoNuevo(alTenerla)` al resolver o escalar, con lo que cierra la ventana cuando llega la mesa; `dejarPorUnaIssue()` al abrir una issue; `datos()` para que [abrir-la-issue](../abrir-la-issue/) sepa si la issue es tuya y [abrir-las-acciones](../abrir-las-acciones/) saque de la mesa el escalado o la issue de una fila.

## De qué depende

- El bridge: la mesa (`GET /api/issues`), con su acceso (`ayudantes-bridge.js`: `mesaDelBridge`).
- Compartido de incidencias ([compartido](../compartido/)): el día y la hora de una fecha ISO (`ayudantes-fechas.js`, `cuandoIso`), y los estilos de la tarjeta (`tarjeta.css`), del vacío (`vacio.css`) y de las vistas de incidencias (`vista.css`).
- Compartido global: `ui/html.js` (`esc`), `ui/crossfade.js` (el fundido al volver con lo nuevo) y `ui/picker.js` (`openPicker`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`, con un `fetch` falso, que hace de bridge), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con y sin la foto de una issue tuya en el workspace del bridge.

De cuándo son los datos y si están al día (`deCuandoEs`) lo lleva también [ver-backlog](../ver-backlog/), con su copia: solo lo usan las dos.

La lógica pura (`ayudantes-reglas.js`: las listas, si hay que repintar y de cuándo son los datos), lo que da a cada pieza (`ayudantes-piezas.js`), el panel que pinta (`ayudantes-vista.js`) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; pintarse, ponerse al día, entrar y volver, unitarias con el DOM simulado y relojes falsos, y el e2e.

Las pruebas encuentran el panel y la mesa vacía por su marca `data-marca` (`la-mesa`, `mesa-vacia`) y sus piezas por las suyas. El e2e no mira textos.

## Estilos

`ver-la-mesa.css`: el panel, sus dos columnas, la de la derecha de 320 px con sus tarjetas más apretadas, dónde va cada columna de issues, la mesa vacía, la entrada en cascada (con la barra de Hoy y el histórico creciendo, y en pausa mientras entra la barra de navegación) todo en una columna en pantallas estrechas y, en las de móvil, más margen abajo. La página (`.iss-page`) es suya: la pantalla de trabajo lleva la suya (`.iss-work-page`). La tarjeta (`.iss-card`) y el vacío (`.iss-empty`) vienen del compartido de incidencias (`compartido/tarjeta.css` y `compartido/vacio.css`).

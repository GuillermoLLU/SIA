# ver-issue-del-backlog (web)

El panel lateral de una issue del Backlog, a la derecha de la lista. Es la mitad web de [ver-issue-del-backlog](../../../../server/incidencias/ver-issue-del-backlog/).

- **Abrirlo y cerrarlo:** pulsar una fila lo abre con «Cargando…» y pide la issue; pulsar otra vez la misma, o su ×, lo cierra. Si mientras llegaba se abrió otra, la que llega tarde no se pinta. Si no se puede pedir, avisa con su motivo y lo cierra.
- **La issue:** su código con el enlace a Remedy (si lo trae), el título, su línea (criticidad, centro, origen, si está priorizada por negocio y cuánto hace), lo que dice el centro (o «Sin descripción.»), la ficha (estado y motivo, criticidad, categoría, responsable en Remedy, cuándo se reportó y su último cambio) y las notas de Remedy.
- **Las notas de Remedy:** plegadas bajo «Notas de Remedy» con cuántas son; al desplegarlas, en tarjetas de la más reciente a la más antigua, solo la primera abierta, con quién, su primera línea (hasta 90 caracteres, con «…» si sigue), cuándo y el texto. Sin notas lo dice, y si la foto no las trae pide un CSV nuevo.
- **Si ya la tiene alguien:** lo dice, con quién y desde cuándo, y no ofrece acciones.
- **Un doble clic en un desplegable** (las notas de Remedy o una nota) lo abre o lo cierra una sola vez: el segundo clic no cuenta.
- **Priorizar:** «Priorizar», o «Ya priorizada» apagado si ya lo está; pulsarlo avisa de que aún no está, porque es la etiqueta PRIO de Remedy y SIA no puede escribirla.

## Cómo se invoca

`crearPanelDeLaIssue(raiz, { api, avisar, alCambiar, asignacion })` devuelve `{ abierta(), html(ahora), alternar(id), cerrar(), repintar() }`. La composición (`web/src/main.js`) la crea al montar el Backlog (`montarElBacklog`) con:

- `api`: el cliente del bridge de la app (`ui/api.js`), con el que pide la issue (`ayudantes-bridge.js`).
- `avisar`: el aviso de la app.
- `alCambiar()`: volver a pintar la lista ([ver-backlog](../ver-backlog/)) al abrirlo o cerrarlo, porque el panel va dentro de ella.
- `asignacion`: lo de asignar la issue ([asignar-issue](../asignar-issue/)), que el panel pinta en sus acciones: `preparar()`, que se espera junto con la issue (pide el equipo); `errorHtml()`, el error de asignar; `formularioHtml(issue)`, el formulario; y `olvidar()`, que lo deja limpio al abrir o cerrar.

Lo que devuelve lo usa la composición: `abierta()` y `html(ahora)` se los da a ver-backlog como `lateral`, y `alternar(id)` como `alPulsarFila`; y a asignar-issue, `abierta()` para saber cuál asigna, `repintar()` mientras asigna y si falla, y `cerrar()` al asignarla.

## De qué depende

- El bridge: la issue (`GET /api/backlog/:id`, [ver-issue-del-backlog](../../../../server/incidencias/ver-issue-del-backlog/)), con su acceso (`ayudantes-bridge.js`: `issueDelBridge`, con el id escapado).
- Compartido de incidencias ([compartido](../compartido/)): la criticidad y el origen de una fila (`ayudantes-piezas.js`), el día y la hora, cuánto hace y cuándo frente a hoy (`ayudantes-fechas.js`), los nombres de los estados, las criticidades y los motivos (`constantes.js`), la línea de la issue y su código (`linea.css` y `codigo.css`), los subtítulos (`subtitulo.css`), la caja de lo que dice el centro (`caja-de-texto.css`) y el vacío de sus notas (`vacio.css`); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`, con un `fetch` falso, que hace de bridge), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una issue libre con dos notas en el workspace del bridge.

La lógica pura (`ayudantes-reglas.js`: la primera línea de una nota), lo que pinta (`ayudantes-vista.js`: el panel y las notas) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; abrir, cerrar, el fallo, la que llega tarde y Priorizar, unitarias con el DOM simulado y el e2e.

Las pruebas encuentran el panel, si ya la tiene alguien, las notas y cada nota por su marca `data-marca` (`panel-de-la-issue`, `ya-la-tiene`, `notas-de-remedy` y `nota-de-remedy`), la × por su `data-side-close`, Priorizar por su `data-prioritize`, el lateral por su `data-side` y cada desplegable por su `summary`. El e2e no mira textos.

## Estilos

`ver-issue-del-backlog.css`: el lateral con su cabecera, el enlace a Remedy y la ×, el cuerpo con su scroll, el título, la línea, la caja de quién la tiene, las acciones en dos columnas con la de Priorizar, las notas de Remedy desplegables en tarjetas y el «Cargando…». Las cajas de las acciones (`.bl-act`, su título y su nota) las lleva también, como copia, el formulario de asignar ([asignar-issue](../asignar-issue/)); y el «Cargando…» (`.bl-empty`) es copia del vacío de [ver-backlog](../ver-backlog/). La línea de la issue con sus piezas, los subtítulos (`.iss-sub` y `.iss-low`), la caja de lo que dice el centro (`.iss-notes`) y el vacío de las notas (`.iss-empty`) vienen del compartido de incidencias (`compartido/linea.css`, `compartido/codigo.css`, `compartido/subtitulo.css`, `compartido/caja-de-texto.css` y `compartido/vacio.css`). La marca de priorizada (`.iss-prio`) y la ficha (`.iss-kv`) las lleva como copia, porque las usan también la lista del Backlog ([ver-backlog](../ver-backlog/)) y el Detalle de una issue ([detalle-de-la-issue](../detalle-de-la-issue/)); nadie las refina, así que las copias no se pisan.

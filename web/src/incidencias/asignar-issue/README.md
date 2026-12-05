# asignar-issue (web)

Asignar una issue del Backlog a alguien del equipo de Issues, desde la caja «Asignar» del panel lateral de la issue, si nadie la tiene ya. Es la mitad web de [asignar-issue](../../../../server/incidencias/asignar-issue/).

- **A quién:** el selector ofrece a quien conoce el origen de la issue (SGA o SISU, sin mayúsculas ni espacios de más; quien no trae proyectos, los conoce todos). Sin nadie, se apaga y dice «Nadie con el conocimiento de SGA» (o SISU).
- **Asignar:** está siempre encendido. Sin elegir a nadie dice «Elige a quién asignarla.» y no asigna. Mientras asigna se apaga y dice «Asignando…», así que va una sola vez aunque se pulse varias.
- **Asignada:** avisa «Asignada a Ana: ya está en su mesa.» («esa persona» si no está en el equipo pedido), cierra el panel y pone al día la lista.
- **Si falla:** enseña su motivo encima de las acciones y Asignar vuelve a encenderse.

El equipo se pide una vez, al abrir la primera issue; si llega vacío, se pide otra vez al abrir la siguiente.

## Cómo se invoca

`crearAsignacion(raiz, { api, avisar, abierta, alCambiar, alAsignar })` devuelve `{ preparar(), errorHtml(), formularioHtml(issue), olvidar() }`, la pieza `asignacion` que pinta el panel ([ver-issue-del-backlog](../ver-issue-del-backlog/)). La composición (`web/src/main.js`) la crea al montar el Backlog (`montarElBacklog`) con:

- `api`: el cliente del bridge de la app (`ui/api.js`), con el que pide el equipo y asigna (`ayudantes-bridge.js`).
- `avisar`: el aviso de la app.
- `abierta()`: la issue abierta en el panel, la que se asigna.
- `alCambiar()`: volver a pintar el panel cuando cambian el error o «Asignando…».
- `alAsignar()`: cerrar el panel y poner al día la lista ([ver-backlog](../ver-backlog/)); si falla, lo enseña como un fallo al asignar.

La feature escucha en la raíz del Backlog el envío de su formulario (`data-assign-form`); el de cualquier otro formulario no lo toca. Abrir la lista del selector y elegir son de ver-backlog, que atiende los clics de todos los selectores del Backlog.

## De qué depende

- El bridge: el equipo de Issues (`GET /api/backlog/people`, [listar-equipo-de-issues](../../../../server/incidencias/listar-equipo-de-issues/)) y asignar (`POST /api/backlog/:id/assign`), con su acceso (`ayudantes-bridge.js`: `equipoDelBridge` y `asignarEnElBridge`, con el id escapado).
- Compartido de incidencias ([compartido](../compartido/)): el origen de una issue y quién lo conoce (`ayudantes-origen.js`).
- Compartido global: `ui/html.js` (`esc`) y `ui/picker.js` (`peoplePicker`); el botón (`.lab-btn`) y el selector (`.pick*`), de `style.css`.
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`, con un `fetch` falso, que hace de bridge), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una issue libre en el workspace del bridge y una compañera de SGA en el equipo (`SIA_E2E_COMPANEROS`).

La lógica pura (`ayudantes-reglas.js`: el nombre de quien se elige y el aviso), lo que pinta (`ayudantes-vista.js`: el formulario y el error) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; pedir el equipo, enviar sin elegir, asignar, el fallo y olvidar, unitarias con el DOM simulado y el e2e.

Las pruebas encuentran el formulario por su `data-assign-form`, el selector por sus `data-pick-btn` y `data-pick-opt`, el error por su marca `data-marca` (`error-de-asignar`) y el aviso de la app por la suya (`aviso`). El e2e no mira textos.

## Estilos

`asignar-issue.css`: el error en rojo, la fila del selector con Asignar y el selector a su altura. Las cajas de las acciones (`.bl-act`, su título y su nota) son copia de las de ver-issue-del-backlog, que las usa también para Priorizar.

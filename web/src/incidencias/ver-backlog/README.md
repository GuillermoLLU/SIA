# ver-backlog (web)

La lista del Backlog: la cola del equipo, lo que nadie tiene aún, en el orden en que la regla elegida lo iría repartiendo. Es la mitad web de [ver-backlog](../../../../server/incidencias/ver-backlog/).

- **Las tarjetas:** SISU, SGA, Priorizadas y las cuatro criticidades, cada una con cuántas son lo suyo contando con lo marcado en los otros grupos. Pulsar una filtra la lista y la marca; pulsarla otra vez la quita. Dentro de un grupo se suman (críticas y altas) y entre grupos se cruzan (críticas solo de SISU).
- **El buscador:** acota por código, centro o texto, sin acentos ni mayúsculas, sin perder el foco ni el cursor. Filtrar no cambia el puesto de cada issue. Con un filtro puesto dice cuántas se ven de cuántas, con «Ver todas».
- **La lista:** cada fila con su puesto, su criticidad, su centro (o una raya), su origen, si está priorizada por negocio, cuánto hace que entró y su texto. La abierta en el panel lateral sale marcada.
- **El orden:** el selector de la regla vuelve a pedir la cola con ella; si falla, avisa con su motivo.
- **La fecha de la foto:** en rojo si no es de hoy. Pulsarla vuelve a pedir la cola; mientras tanto se apaga y dice «Actualizando…», así que se pide una vez aunque se pulse varias. Si llega lo mismo, no repinta la lista; si falla, avisa con su motivo.
- **Sin foto, con la cola vacía, sin nada que cumpla el filtro o sin poder pedirla:** lo dice.
- **Un doble clic cuenta como uno:** en una tarjeta la marca una vez, en una fila la abre (o la cierra) una vez y el selector de la regla se queda abierto.

## Cómo se invoca

`crearBacklog(raiz, { api, avisar, lateral, alPulsarFila })` devuelve `{ ensenar(), pintar(), ponerseAlDia() }`. La composición (`web/src/main.js`) la crea al montar el Backlog (`montarElBacklog`) con:

- `api`: el cliente del bridge de la app (`ui/api.js`), con el que pide la cola (`ayudantes-bridge.js`).
- `avisar`: el aviso de la app.
- `lateral`: el panel lateral de una issue ([ver-issue-del-backlog](../ver-issue-del-backlog/)), que la lista pinta a su derecha: `abierta()`, el id de la que está abierta (o ninguno), y `html(ahora)`, su contenido, con la hora de la última carga de la lista.
- `alPulsarFila(id)`: lo que pasa al pulsar una fila: el `alternar` del panel, que la abre o, si ya está abierta, la cierra.

Lo que devuelve lo usa la composición: `ensenar()` al entrar en el Backlog; `pintar()` cuando el panel lateral se abre o se cierra; y `ponerseAlDia()` tras asignar una issue.

## De qué depende

- El bridge: la cola (`GET /api/backlog?rule=`, [ver-backlog](../../../../server/incidencias/ver-backlog/)), con su acceso (`ayudantes-bridge.js`: `colaDelBridge`, con la regla escapada).
- Compartido de incidencias ([compartido](../compartido/)): la criticidad y el origen de una fila (`ayudantes-piezas.js`), cuánto hace y el día y la hora de una fecha ISO (`ayudantes-fechas.js`) el icono de recargar (`constantes-iconos.js`) y los estilos de la línea de una issue (`linea.css`), de su código (`codigo.css`) y de las vistas de incidencias (`vista.css`).
- Compartido global: `ui/html.js` (`esc` y `fold`) y `ui/picker.js` (el selector de la regla y los clics de los selectores).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`, con un `fetch` falso, que hace de bridge), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de tres issues libres en el workspace del bridge.

De cuándo es la foto (`deCuandoEs`) es copia del de [ver-la-mesa](../ver-la-mesa/): solo lo usan las dos.

La lógica pura (`ayudantes-reglas.js`: el filtro, las cuentas de las tarjetas y de cuándo es la foto), lo que pinta (`ayudantes-vista.js`) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; pedir la cola, filtrar, buscar, ordenar, recargar y pulsar una fila, unitarias con el DOM simulado y el e2e.

Las pruebas encuentran la página, las tarjetas, la lista, el vacío, la falta de foto, el fallo y cuántas se ven por su marca `data-marca` (`backlog`, `tarjetas-del-backlog`, `lista-del-backlog`, `backlog-vacio`, `backlog-sin-foto`, `backlog-sin-cargar` y `cuantas-se-ven`); las tarjetas por su `data-key` y `data-value`, las filas por su `data-id`, el buscador por su `data-q`, la fecha por su `data-reload` y el selector de la regla por su campo `rule`. El e2e no mira textos.

## Estilos

`ver-backlog.css`: la página, las tarjetas con el punto de su color y la marcada, la cabecera con el buscador, cuántas se ven, el orden y la fecha que recarga, la lista con su propio scroll y sus filas (la abierta, marcada), y el vacío. El vacío (`.bl-empty`) lo lleva también, como copia, [ver-issue-del-backlog](../ver-issue-del-backlog/) para su «Cargando…». La línea de cada fila con su criticidad, su centro, su origen, cuánto hace y su texto viene del compartido de incidencias (`compartido/linea.css` y `compartido/codigo.css`). La marca de priorizada (`.iss-prio`) la lleva como copia, como el panel ([ver-issue-del-backlog](../ver-issue-del-backlog/)), y la fecha que recarga es suya (`.bl-reload`): no usa la de la mesa (`.iss-date`), que es de [cargar-foto](../cargar-foto/). Los colores de la vista (`.iss-view`) vienen del compartido de incidencias (`compartido/vista.css`).

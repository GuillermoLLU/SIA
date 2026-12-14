# traspasar-varias (web)

Traspasar de una vez varias issues tuyas, para irte de vacaciones o cambiar de turno, desde «Traspasar» en la tarjeta Hoy de la mesa, debajo de «Asignar siguiente issue». El traspaso es el de SIA: en Remedy no se toca nada, porque aún no está integrado.

Una sola ventana, de altura fija, con tres paneles:

- **En curso** y **Mis escaladas:** tus issues cogidas en SIA, las Asignadas o En curso y las que esperan a un tercero, cada una con su casilla, su criticidad, su centro, su origen (SGA o SISU), su número y su texto. Cada panel tiene su propio scroll. Las resueltas y las que no son tuyas no salen.
- **Traspasar a:** «A un compañero» (con la que se abre) o «A otro equipo», el selector del compañero o del equipo y el motivo, como en el traspaso de una sola issue.

Arriba, «Seleccionar todo» y cuántas hay marcadas. Al elegir un compañero, las issues de un origen que no conoce se apagan y se desmarcan, con el motivo al pasar por encima («Ana no tiene el conocimiento de SISU»); otro compañero o «A otro equipo» las vuelve a dejar marcar. «Seleccionar todo» solo marca las que se pueden traspasar. El selector ofrece a todo el equipo de Issues.

«Traspasar» está apagado hasta que hay una marcada. Si falta el compañero, el equipo o el motivo (sin contar los espacios), dice lo primero que falta y no traspasa; si el motivo pasa de 4000 caracteres (contados como letras: un emoji es uno; a otro equipo, la nota entera), lo dice. Mientras traspasa se apaga, así que va una sola vez aunque se pulse varias. Manda todas las marcadas al bridge en una sola petición, y es el bridge quien las traspasa una a una: aunque se recargue o se cierre la página justo después de pulsar, las termina todas y nunca queda el traspaso a medias.

- **A un compañero:** [traspasar-varias](../../../../server/incidencias/traspasar-varias/) del bridge, que la base solo deja pasar a quien conoce el origen de cada una.
- **A otro equipo:** [anotar-varias](../../../../server/incidencias/anotar-varias/) del bridge, una nota interna en cada una («Traspasada a Maestros: motivo»).

Al acabar, cierra la ventana, pone al día la mesa y avisa abajo a la derecha de cuántas se traspasaron, con «Pendiente el traspaso en Remedy: aún no está integrado.». Si alguna no se traspasa, el bridge sigue con las demás y el aviso, en rojo, dice cuántas sí y el motivo de cada una que no. Si el bridge no hace el traspaso (por ejemplo, sin red), lo dice en la ventana y vuelve a encender el botón. Si la ventana se cierra mientras traspasa, termina igual y, si el bridge no lo hace, el motivo sale en el aviso.

## Cómo se invoca

`crearTraspasoDeVarias(raiz, { api, avisar, avisarDelFallo, alAbrir, alTraspasar })` devuelve `{ botonHtml(), abrir(mesa, alCerrar), cerrar() }`. La composición (`web/src/main.js`) la crea al montar la mesa con el cliente del bridge, el aviso y el de los fallos, cómo abrir su ventana (`alAbrir`, el `traspasarVarias` de [abrir-las-acciones](../abrir-las-acciones/)) y cómo ponerse al día (`alTraspasar`, el de [ver-la-mesa](../ver-la-mesa/)); da `botonHtml` a la tarjeta Hoy ([ver-mi-dia](../ver-mi-dia/)), tras el de [coger-siguiente](../coger-siguiente/), y la pasa como asistente `varias` a abrir-las-acciones.

Al pulsar el botón, se apaga mientras pide abrir la ventana; si no se puede (por ejemplo, sin red para pedir los compañeros), avisa con el motivo. `abrir` pide los compañeros, pinta la ventana con las issues de la mesa y atiende Escape (con un selector abierto, lo cierra; si no, cierra la ventana); `cerrar` suelta Escape. Cerrar la ventana (Cancelar, pulsar fuera sin haber empezado a pulsar dentro, o al traspasar) y sus selectores los atiende abrir-las-acciones, como en el resto de las ventanas de la mesa.

## De qué depende

- El bridge: `GET /api/issues/teammates` ([listar-companeros](../../../../server/incidencias/listar-companeros/)), `POST /api/issues/transfer` ([traspasar-varias](../../../../server/incidencias/traspasar-varias/)) y `POST /api/issues/notes` ([anotar-varias](../../../../server/incidencias/anotar-varias/)), por el cliente que le pasa la app.
- Del navegador: `FormData`.
- Compartido de incidencias ([compartido](../compartido/)): los compañeros en el bridge (`ayudantes-bridge.js`), el origen de una issue y quién lo conoce (`ayudantes-origen.js`), la criticidad y el origen de una fila (`ayudantes-piezas.js`), el aviso de lo que falta y los campos de la ventana (`ayudantes-ventana.js`) el fondo y el formulario de las ventanas (`ventana.css`), y la línea de una issue (`linea.css`) y la letra de su código (`codigo.css`).
- Compartido global: `ui/html.js` (`esc` y `svg`), `ui/picker.js` (`pickerHtml`, `peoplePicker`, `openPicker` y `closePickers`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con las issues en el workspace del bridge y las da por cogidas, y `ayudantes-marcas.js`.

Los equipos de prueba (`constantes.js`), los iconos de las dos opciones (`constantes-iconos.js`), lo que falta para traspasar, la nota a otro equipo y el estilo de las dos opciones (`.tv-seg`) son los mismos que los de [traspasar-issue](../traspasar-issue/): solo los usan las dos, así que cada una lleva su copia.

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: qué issues se traspasan, los equipos, lo que falta, la nota, el tope del motivo y el aviso, con sus límites), con mutantes (`mutantes.js`), salvo un equivalente: sin ningún fallo, las traspasadas son todas, así que el aviso da lo mismo con las traspasadas que con todas; la ventana con el DOM simulado y el bridge falso (`traspasar-varias.test.js`: las listas, marcar y «Seleccionar todo», apagar las de un origen que el compañero no conoce, cambiar de opción, lo que falta, el motivo de más, traspasar a un compañero y a otro equipo en una sola petición, un fallo a medias, un fallo del bridge, cerrar mientras traspasa, el botón de la tarjeta y lo de fuera de la ventana; y `escape.test.js`, aparte porque Escape se escucha en el primer documento); y el e2e, que traspasa a otro equipo con dobles clics y comprueba que apretar dentro y soltar fuera no cierra y que Cancelar no traspasa. En el e2e no hay compañeros, así que el traspaso a un compañero lo prueban las unitarias.

Las pruebas encuentran cada pieza por su marca `data-marca` (`abrir-traspasar-varias`, `ventana-de-traspasar-varias`, `traspasar-varias`, `motivo-del-traspaso-de-varias`, `error-del-traspaso-de-varias`) o por sus `data-*` (`data-tv-issue`, `data-tv-fila`, `data-tv-all`, `data-tv-count`, `data-tv-mode`, `data-tv-pane`, `data-tv-titulo`, `data-tv-vacio`, `data-tv-centro` y `data-tv-texto`, y los del selector); lo escrito en el formulario se lee y se pone por el nombre de sus campos (`mode`, `to`, `team` y `comment`), como en traspasar-issue; el e2e no mira textos.

## Estilos

`traspasar-varias.css`: el botón de la tarjeta Hoy (`.tv-open`), la ventana ancha y de altura fija (`.tv-form`), «Seleccionar todo» y el contador, los tres paneles (`.tv-list`, `.tv-group`, `.tv-rows` con su scroll, `.tv-dest`), cada fila con su casilla (`.tv-row`, apagada con `.tv-off`), el vacío, las dos opciones (`.tv-seg`), el motivo y el botón apagado. En pantallas estrechas los paneles van uno debajo de otro.

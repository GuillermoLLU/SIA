# traspasar-issue (web)

Traspasar una issue tuya, desde «Otras acciones» de su pantalla de trabajo o desde Seguimiento · Mías. Una sola ventana con dos opciones arriba que cambian el formulario en el sitio: «A un compañero», con la que se abre, y «A otro equipo». Al cambiar de opción se cierra el selector que estuviera abierto, se va el aviso de lo que falta y el motivo se conserva. El foco empieza en el motivo.

- **A un compañero:** de Issues que conozca su origen (SGA o SISU, sin mayúsculas ni espacios de más; quien no trae grupos, los conoce todos). Sin nadie, el selector se apaga y dice «Nadie más tiene el conocimiento de SGA» (o SISU). La issue se queda en SIA: el bridge la mueve y la mesa se pone al día.
- **A otro equipo:** uno de los equipos de prueba (`constantes.js`), agrupados, hasta tener los grupos de soporte de Remedy. Queda como nota interna en Seguimiento («Traspasada a Maestros: motivo»); aún no llega a Remedy.

«Traspasar» está siempre encendido: si falta el compañero, el equipo o el motivo (sin contar los espacios), dice lo primero que falta y no traspasa; elegir o escribir quita el aviso. Mientras traspasa se apaga, así que va una sola vez aunque se pulse varias. Si el bridge lo hace, la ventana se cierra, la mesa o Seguimiento se ponen al día y avisa; si no, dice su motivo y vuelve a encenderse. Si la ventana se cierra mientras traspasa (Escape, Cancelar o pulsar fuera), se termina igual; y si el bridge no lo hace, el motivo sale en el aviso. Escape, con un selector abierto, solo lo cierra.

## Cómo se invoca

`crearTraspaso(raiz, { api, avisar, alTraspasar, alAnotar })` devuelve `{ abrir(issue, alCerrar), cerrar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearTraspaso`, con el cliente del bridge; la mesa le pasa su aviso y, en `alTraspasar`, recarga su mesa y, en `alAnotar`, pone al día Seguimiento. `abrir` pide los compañeros, pinta la ventana en `raiz` y atiende Escape; `cerrar` suelta Escape. Cerrar la ventana (Cancelar, pulsar fuera sin haber empezado a pulsar dentro, o al traspasar) lo hace [abrir-las-acciones](../abrir-las-acciones/), que es quien la abre, como con el resto de las ventanas de la mesa, y llama a `cerrar`. Los selectores los atiende abrir-las-acciones, como los de todas las ventanas de la mesa.

## De qué depende

- El bridge: `GET /api/issues/teammates` ([listar-companeros](../../../../server/incidencias/listar-companeros/)), `POST /api/issues/:id/transfer` ([traspasar-issue](../../../../server/incidencias/traspasar-issue/)) y `POST /api/issues/:id/notes` ([anotar-issue](../../../../server/incidencias/anotar-issue/)), por el cliente que le pasa la app.
- Del navegador: `FormData`.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue y la nota en el bridge (`ayudantes-bridge.js`), el aviso de lo que falta y los campos de la ventana (`ayudantes-ventana.js`) y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc` y `svg`), `ui/picker.js` (`pickerHtml`, `peoplePicker`, `openPicker` y `closePickers`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge y la da por cogida con `cogidas`, y `ayudantes-marcas.js`.

El origen de una issue, quién lo conoce y cómo se piden los compañeros los usa igual [reasignar-escalado](../reasignar-escalado/), que lleva su copia; el origen es además una copia del de `web/src/issues/origin.js`, que aún usan la composición (el origen del chat de una issue) y el panel del Backlog.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-del-traspaso`, `traspasar`, `error-del-traspaso`), por los `data-*` de las opciones y de los paneles o por el nombre de sus campos; el aviso de la app, por la suya (`aviso`). El e2e no mira textos. En el e2e, el Supabase falso no da compañeros, así que prueba el traspaso a otro equipo; el traspaso a un compañero lo prueban las unitarias.

## Estilos

`traspasar-issue.css`: la ventana, las dos opciones de arriba (la elegida, en negro), los paneles de cada opción, el motivo y el pie. El fondo de la ventana (`.iss-modal`) es copia del de `web/src/issues/issues.css` y va en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, manda el suyo y la copia no lo pisa. Las del formulario (`.iss-act-form`, `.iss-act-err` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

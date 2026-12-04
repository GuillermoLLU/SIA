# reasignar-escalado (web)

Reasignar el escalado de otro compañero (#136), desde Seguimiento · Equipo («Reasignar» en su fila) o desde su pantalla de trabajo, si se abre. La ventana, «Reasignar a un compañero», tiene un selector y el motivo, con el foco en el motivo. En el selector va primero «Nombre (a mí)», si conozco su origen y no soy quien lo lleva, y después los compañeros de Issues que lo conocen, sin quien lo lleva (SGA o SISU, sin mayúsculas ni espacios de más; quien no trae grupos, los conoce todos). Sin nadie, el selector se apaga y dice «Nadie más tiene el conocimiento de SGA» (o SISU).

- **A mí:** pasa a mi mesa de verdad (el bridge me la da) y el motivo queda como nota en su Seguimiento; después la mesa se pone al día o, si estaba abierta, la vuelve a abrir ya mía, y avisa «INC… ya está en tu mesa.».
- **A otro compañero:** de momento, de prueba (la base aún no mueve la issue de una persona a otra): cierra y avisa de que está preparado pero no se mueve.

«Reasignar» está siempre encendido: si falta el compañero o el motivo (sin contar los espacios), dice lo primero que falta y no reasigna; elegir o escribir quita el aviso. Mientras pasa a mi mesa se apaga, así que va una sola vez aunque se pulse varias. Si el bridge no me la da, dice su motivo, vuelve a encenderse y no deja la nota. Si la ventana se cierra mientras pasa a mi mesa (Escape, Cancelar o pulsar fuera), se termina igual; y si el bridge no me la da, el motivo sale en el aviso. Escape, con el selector abierto, solo lo cierra.

## Cómo se invoca

`crearReasignacion(raiz, { api, yo, avisar, alQuedarmela })` devuelve `{ abrir(escalado, alCerrar), cerrar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearReasignacion`, con el cliente del bridge; la mesa le pasa quién soy (`yo`, con su id, su nombre y sus grupos), su aviso y, en `alQuedarmela(id)`, qué hacer cuando me la quedo: ponerse al día desde el panel o, con la issue abierta, volver a abrirla con [abrir-la-issue](../abrir-la-issue/); cuál de las dos lo decide [ver-la-mesa](../ver-la-mesa/) (`ponerseAlDiaOVolverALaIssue`). `abrir` recibe el escalado (su id, si es de SISU y quién lo lleva, que [abrir-las-acciones](../abrir-las-acciones/) saca de los escalados de la mesa o de la issue abierta), pide los compañeros, pinta la ventana en `raiz` y atiende Escape; `cerrar` suelta Escape. Cerrar la ventana (Cancelar, pulsar fuera sin haber empezado a pulsar dentro, o al reasignar) lo hace [abrir-las-acciones](../abrir-las-acciones/), que es quien la abre, como con el resto de las ventanas de la mesa, y llama a `cerrar`. El selector lo atiende abrir-las-acciones, como los de todas las ventanas de la mesa.

## De qué depende

- El bridge: `GET /api/issues/teammates` ([listar-companeros](../../../../server/incidencias/listar-companeros/)), `POST /api/issues/:id/take` ([pasar-a-mi-mesa](../../../../server/incidencias/pasar-a-mi-mesa/)) y `POST /api/issues/:id/notes` ([anotar-issue](../../../../server/incidencias/anotar-issue/)), por el cliente que le pasa la app.
- Del navegador: `FormData`.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue y la nota en el bridge (`ayudantes-bridge.js`), el aviso de lo que falta y los campos de la ventana (`ayudantes-ventana.js`) y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`), `ui/picker.js` (`peoplePicker`, `openPicker` y `closePickers`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con el escalado de otro en el workspace del bridge, y `ayudantes-marcas.js`.

El origen de un escalado, quién lo conoce y cómo se piden los compañeros son una copia de los de [traspasar-issue](../traspasar-issue/) (que los usa igual) y, el origen, también de `web/src/issues/origin.js`, que aún usan la composición (el origen del chat de una issue) y el panel del Backlog.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-de-reasignar`, `motivo-de-reasignar`, `reasignar`, `error-de-reasignar`) o por los `data-*` del selector; el aviso de la app, por la suya (`aviso`). El e2e no mira textos. En el e2e, el Supabase falso no da compañeros, así que prueba reasignármelo a mí; a otro compañero lo prueban las unitarias.

## Estilos

`reasignar-escalado.css`: la ventana, el selector, el motivo y el pie. El fondo de la ventana (`.iss-modal`) es copia del de `web/src/issues/issues.css` y va en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, manda el suyo y la copia no lo pisa. Las del formulario (`.iss-act-form`, `.iss-act-err` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

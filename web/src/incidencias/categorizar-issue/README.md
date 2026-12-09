# categorizar-issue (web)

La pestaña Categorización de la pantalla de trabajo de una issue, entre Seguimiento y Relacionadas: su título y su categorización en Remedy, para verlos y, si es de tu mesa, cambiarlos.

- **Al abrir la pestaña** (o la issue con ella a la vista), enseña lo que ya tiene (los tres niveles de producto, su nombre y la operacional; de una foto de antes, los niveles de su categoría) y pide al bridge el título y los catálogos de Remedy. Al llegar, el formulario; si no se puede (sin Remedy), el motivo encima de lo que tiene. Lo que llega cuando ya hay otra issue abierta no se pinta.
- **El formulario:** el tipo de ticket de Remedy dicho en español; el título, que se añade al resumen de Remedy tras su base y « - », con lo que cabe en sus 100 caracteres; y la categorización de producto (niveles 1, 2 y 3 y nombre de producto) y la operacional (una sola categoría), con desplegables en cascada: cada nivel ofrece lo que cuadra con los anteriores, elegir uno vacía los de debajo y el que solo tiene una opción se elige solo. Cada nivel lleva lo que es en el `title` de su icono; las operacionales van por tipo (incidencia, petición y las que no se conocen, en «Otras») con lo que significa cada una en su `title`, TECAD sale pero no se elige (no debe usarse) y, debajo, lo que significa la elegida. Lo que tiene y no está entre las opciones (no está en el catálogo o no es de su tipo de ticket) sale aparte, «No disponible para este ticket», para cambiarlo; un nivel sin opciones se apaga y lo dice. BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a su escalado (con la etiqueta ITD). En un bug escalado, la operacional sale apagada con «La puso SIA al escalar a un N3 o al unirla a su escalado: no se cambia a mano.»; si una issue la tiene sin estar escalada, debajo se pide elegir otra (y falta por cubrir, porque no está en su catálogo).
- **Obligatorio:** todo nivel con opciones; lo que falta se dice («Falta por cubrir: …») y no deja guardar. El bridge lo vuelve a comprobar todo.
- **Guardar en Remedy:** solo en una issue de tu mesa (si no, se ve apagado y se dice por qué); manda el título y lo elegido una sola vez aunque se envíe dos, avisa y vuelve a abrir la issue, que ya trae lo guardado. Si el bridge lo rechaza, su motivo bajo el formulario y se puede volver a guardar; elegir otra cosa lo borra. El título escrito no se pierde al elegir.

## Cómo se invoca

`crearCategorizacion(raiz, { api, avisar, issueAbierta, alGuardar })` devuelve `{ panelHtml(issue), cargar() }`. La composición (`web/src/main.js`) la crea al montar la mesa con el cliente del bridge de la app, su aviso, la issue abierta de [abrir-la-issue](../abrir-la-issue/) y lo que hace al guardar (`alGuardar(id)`: volver a abrir la issue con abrir-la-issue).

- `panelHtml(issue)`: lo que ya tiene, que le pide abrir-la-issue y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta en el panel de la pestaña.
- `cargar()`: pedir y pintar el formulario de la issue abierta; se lo pasa a la pantalla de trabajo, que lo llama cada vez que enseña la pestaña (`alEnsenarCategorizacion`).

La feature escucha en la raíz de la mesa lo que se elige en sus desplegables (el `input` de su campo oculto) y el envío de su formulario; el clic en sus desplegables lo atiende el propio formulario (`pickClick`), que no lo deja seguir hacia la mesa.

## De qué depende

- El bridge: ver la categorización (`GET /api/issues/:id/categorization`, [ver-categorizacion](../../../../server/incidencias/ver-categorizacion/)) y guardarla (`PUT`, [categorizar-issue](../../../../server/incidencias/categorizar-issue/)), con su acceso (`ayudantes-bridge.js`).
- Compartido de incidencias ([compartido](../compartido/)): la ruta de una issue en el bridge (`ayudantes-bridge.js`, `deLaIssue`), lo que significa cada categoría operacional (`ayudantes-categorizacion.js` y `constantes-categorizacion.js`), el icono de información (`constantes-iconos.js`, `INFO`), los subtítulos (`subtitulo.css`) y los campos y el aviso de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/picker.js` (`pickerHtml` y `pickClick`, el selector propio, que enseña la explicación de cada opción); los botones (`.lab-btn`) y el selector (`.pick*`), de `style.css`.
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-marcas.js` (`conMarca`) y `ayudantes-red.js` (`redFalsa`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue tuya en el workspace del bridge (sin Remedy).

Las reglas son las mismas que las del bridge (`server/incidencias/compartido/ayudantes-categorizacion.js`), que las vuelve a comprobar al guardar: cada mitad lleva las suyas. La lógica pura (`ayudantes-reglas.js`: las opciones de cada nivel, lo que falta, elegir en cascada, el tipo de ticket, los valores de la issue, el nombre de cada campo, las operacionales por tipo y lo que ya tiene) y lo que pinta (`ayudantes-vista.js`) llevan unitarias y mutantes; el acceso al bridge, unitarias; cargar, elegir y guardar, unitarias con el DOM simulado y el e2e, que sin Remedy comprueba el motivo y lo que tiene.

Las pruebas encuentran el formulario, lo que ya tiene, su motivo, lo que falta y guardar por su marca `data-marca` (`formulario-de-categorizacion`, `categorizacion-fija`, `error-de-la-categorizacion`, `falta-por-cubrir`, `guardar-la-categorizacion`), la pestaña por su `data-wtab` y cada nivel por el nombre de su campo (`cat:product:0`…). El e2e no mira textos.

## Estilos

`categorizar-issue.css`: el formulario con su título tras la base, los grupos de niveles, el icono de lo que es cada nivel, lo que significa la elegida, lo que falta y el pie; y lo que ya tiene, en dos columnas (una en pantallas estrechas), con su propia clase (`.iss-cat-fija`) en lugar de la ficha del Detalle, que es de [detalle-de-la-issue](../detalle-de-la-issue/).

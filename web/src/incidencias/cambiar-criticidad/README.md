# cambiar-criticidad (web)

Cambiar la criticidad de una issue desde su pantalla de trabajo: pulsar la criticidad en «Datos de la issue» abre una ventana con el selector de criticidad y el motivo, que es obligatorio. Lo puede cambiar cualquiera, sea suya o no.

El selector no ofrece la criticidad que ya tiene la issue. «Guardar» empieza apagado y se enciende solo con otra criticidad de las cuatro de Remedy y un motivo (sin contar los espacios); volver a la que tenía lo apaga. Mientras está apagado, junto a los botones dice qué falta: elegir otra criticidad o el motivo. Al guardar, la ventana se cierra y avisa de que el cambio queda pendiente en Remedy.

Aún no se guarda en ningún sitio: Remedy no está integrado, así que la issue se queda con su criticidad y el motivo no se envía; solo queda el aviso. Por eso guardar no llama al bridge.

Cancelar, Escape o pulsar el fondo cierran la ventana sin avisar; empezar a pulsar dentro (al seleccionar texto) y soltar en el fondo, no. Escape, con el selector abierto, solo lo cierra.

## Cómo se invoca

`crearCambioDeCriticidad(raiz, { avisar })` devuelve `{ abrir(issue, alCerrar), cerrar() }`. La composición (`web/src/main.js`) la crea al montar la mesa con la raíz de la mesa y el aviso de la app, y se la da a [abrir-las-acciones](../abrir-las-acciones/) como el asistente `criticidad`. Pulsar la criticidad en [datos-de-la-issue](../datos-de-la-issue/) le pide a abrir-las-acciones la acción `priority`, que abre esta ventana con la issue abierta; cerrarla (Cancelar, pulsar fuera o al guardar) y sus selectores también son de abrir-las-acciones, como con el resto de las ventanas de la mesa. `abrir` pinta la ventana en `raiz` y atiende Escape; `cerrar` suelta Escape.

## De qué depende

- Del navegador: `FormData`.
- Compartido de incidencias ([compartido](../compartido/)): los nombres de las criticidades (`constantes.js`), los campos de la ventana (`ayudantes-ventana.js`) y el fondo y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`), `ui/picker.js` (`pickerHtml`, `openPicker` y `closePickers`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue tuya en el workspace del bridge, y `ayudantes-marcas.js`.

Las criticidades del selector (`CRITICIDADES`) y la regla que esconde la que ya tiene la issue las usa igual [atender-llamada](../atender-llamada/), que lleva su copia.

La lógica pura (`ayudantes-reglas.js`: lo que falta para guardar y el aviso) lleva unitarias y mutantes; la ventana, unitarias con el DOM simulado y el e2e.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-de-cambiar-criticidad`, `motivo-del-cambio-de-criticidad`, `guardar-la-criticidad`, `falta-para-guardar-la-criticidad`, y `cambiar-criticidad` en la tarjeta de datos), por los `data-*` del selector o por el nombre de sus campos; el aviso de la app, por la suya (`aviso`). El e2e no mira textos.

## Estilos

`cambiar-criticidad.css`: esconde en el selector la criticidad que ya tiene la issue y pinta lo que falta para guardar. El fondo de la ventana (`.iss-modal`) y las del formulario (`.iss-act-form` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

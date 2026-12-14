# reclamar-en-la-llamada (web)

Reclamar al tercero de una issue escalada mientras se atiende la llamada de un centro, sin depender de «Guardar llamada». En la ventana de la Llamada del centro, una issue pendiente enseña arriba a quién está escalada con el botón «Reclamar»; al pulsarlo se abre esta ventana encima de la llamada, que sigue abierta con lo que se haya escrito.

La ventana dice a quién se reclama según el motivo por el que espera (Proveedor, Cliente, SSGG o Centro; si el motivo no lo dice, «al tercero»), de qué issue es y dónde irá: un comentario en su Jira (el ticket de proveedor, si lo tiene) y una nota en el histórico de Remedy. Pide qué se le reclama, con el foco en ello. «Enviar reclamación» empieza apagado y se enciende al escribir algo (sin contar los espacios); mientras está apagado, a su lado dice qué falta.

Aún no se envía a ningún sitio: Jira y Remedy no están integrados, así que al enviar la ventana se cierra y solo queda el aviso de que la reclamación está pendiente. No llama al bridge ni deja nota en SIA.

Cancelar, Escape o pulsar el fondo cierran la ventana sin avisar y dejan la llamada abierta; el segundo clic de un doble clic y empezar a pulsar dentro y soltar en el fondo, no.

## Cómo se invoca

`crearReclamacionEnLaLlamada(raiz, { avisar })` devuelve `{ abrir(issue) }`. La composición (`web/src/main.js`) la crea al montar la mesa con la raíz de la mesa y el aviso de la app, y le da `abrir` a [atender-llamada](../atender-llamada/) como `alReclamar`, que lo llama con la issue de la llamada al pulsar «Reclamar». `abrir` pinta la ventana en el `body` del documento de `raiz`, después de la de la llamada, así que queda encima, y atiende Escape antes que ella.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): a quién espera según el motivo (`TERCERO`, en `constantes.js`) y el fondo y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`), `ui/dialog.js` (`onEscape`), `ui/dom.js` (`pressStartedIn`) y `ui/doble-clic.js` (`esUnClicDeMas`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue escalada a un proveedor en el workspace del bridge, y `ayudantes-marcas.js`.

A quién se reclama (`aQuienSeReclama`) es una copia de la de [reclamar-respuesta](../reclamar-respuesta/), que lo usa igual.

La lógica pura (`ayudantes-reglas.js`: a quién se reclama, lo que falta y el aviso) lleva unitarias y mutantes; la ventana, unitarias con el DOM simulado y el e2e. La de Escape va en su propio fichero (`escape.test.js`), porque `onEscape` escucha en el primer documento que ve.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-de-reclamar-en-la-llamada`, `formulario-de-reclamar-en-la-llamada`, `lo-que-se-reclama-en-la-llamada`, `falta-para-reclamar`, `cancelar-la-reclamacion`, `enviar-la-reclamacion`, y en la llamada `escalada-de-la-llamada` y `reclamar-en-la-llamada`); el aviso de la app, por la suya (`aviso`). El e2e no mira textos.

## Estilos

`reclamar-en-la-llamada.css`: dónde irá la reclamación y lo que falta para enviarla. El fondo de la ventana (`.iss-modal`) y las del formulario (`.iss-act-form` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

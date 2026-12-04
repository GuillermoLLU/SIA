# reclamar-respuesta (web)

Reclamar respuesta al tercero de una issue pendiente, con el botón grande «Reclamar respuesta» de su pantalla de trabajo. La ventana pide qué se le reclama, con el foco en ello, y avisa de que aún no se envía a Remedy.

«Reclamar» está siempre encendido: sin decir qué se reclama, o solo con espacios, dice «Falta: Qué le reclamas.» y no reclama; escribir quita el aviso. Mientras reclama se apaga, así que va una sola vez aunque se pulse varias. Queda como nota en Seguimiento, con a quién se reclama según el motivo por el que espera («Reclamado a Proveedor: …»; a Cliente, SSGG o Centro; y, si el motivo no lo dice, «al tercero»). Si el bridge la guarda, la ventana se cierra, Seguimiento se pone al día y avisa de que aún no le llega; si no, dice su motivo y vuelve a encenderse. Si la ventana se cierra mientras reclama (Escape, Cancelar o pulsar fuera), se termina igual; y si el bridge no la guarda, el motivo sale en el aviso.

## Cómo se invoca

`crearReclamacion(raiz, { api, avisar, alAnotar })` devuelve `{ abrir(issue, alCerrar), cerrar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearReclamacion`, con el cliente del bridge; la mesa le pasa su aviso y, en `alAnotar`, pone al día Seguimiento. `abrir` recibe la issue (su id y el motivo por el que espera), pinta la ventana en `raiz` (con Escape, `alCerrar`) y `cerrar` suelta Escape. Cerrar la ventana (Cancelar, pulsar fuera sin haber empezado a pulsar dentro, o al reclamar) lo hace [abrir-las-acciones](../abrir-las-acciones/), que es quien la abre, como con el resto de las ventanas de la mesa, y llama a `cerrar`.

## De qué depende

- El bridge: `POST /api/issues/:id/notes` ([anotar-issue](../../../../server/incidencias/anotar-issue/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la nota en el bridge (`ayudantes-bridge.js`), el aviso de lo que falta (`ayudantes-ventana.js`) y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue pendiente en el workspace del bridge, y `ayudantes-marcas.js`.

A quién se reclama según el motivo es una copia de lo que usa [acciones-de-la-issue](../acciones-de-la-issue/) para decir a quién está escalada una pendiente (`TERCERO`).

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-de-la-reclamacion`, `lo-que-se-reclama`, `reclamar`, `error-de-la-reclamacion`); el aviso de la app, por la suya (`aviso`). El e2e no mira textos.

## Estilos

`reclamar-respuesta.css`: la ventana, lo que se reclama, el aviso de que aún no llega a Remedy (que solo lleva esta ventana) y el pie. El fondo de la ventana (`.iss-modal`) es copia del de `web/src/issues/issues.css` y va en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, manda el suyo y la copia no lo pisa. Las del formulario (`.iss-act-form`, `.iss-act-err` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

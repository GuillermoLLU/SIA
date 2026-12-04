# devolver-a-la-cola (web)

Devolver a la cola una issue tuya en SIA, desde «Otras acciones» de su pantalla de trabajo, «Devolver a la cola». Pregunta antes, en un diálogo con el número y el título de la issue y que volverá a la cola y podrá cogerla cualquier compañero, con «Devolver» y Cancelar.

Mientras pregunta y mientras la devuelve, el botón se apaga, así que va una sola vez aunque se pulse varias. Cancelar no la devuelve y vuelve a encender el botón. Al aceptar, la devuelve; si el bridge lo hace, la mesa se pone al día y avisa «Devuelta a la cola.»; si no, avisa en rojo con su motivo y vuelve a encender el botón.

## Cómo se invoca

`crearDevolucion(raiz, { api, dialogos, avisar, avisarDelFallo, alDevolver, issueAbierta })` devuelve `{ soltar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearDevolucion`, con el cliente del bridge; la mesa le pasa su raíz, los diálogos de la app, su aviso y el de los fallos, cómo ponerse al día (`alDevolver`) y la issue abierta (`issueAbierta`, con su id y su título, el `abierta` de [abrir-la-issue](../abrir-la-issue/)). «Devolver a la cola» lo pinta [acciones-de-la-issue](../acciones-de-la-issue/) en «Otras acciones» cuando la issue es tuya; la feature escucha en la raíz de la mesa el clic en él, y `soltar()`, al salir de Issues, deja de escuchar.

## De qué depende

- El bridge: `POST /api/issues/:id/release` ([devolver-a-la-cola](../../../../server/incidencias/devolver-a-la-cola/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`) y la frase de los diálogos (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`) y los diálogos de la app (`ui/dialog.js`), que le pasa la mesa.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red), `ayudantes-marcas.js` (`conMarca`), `ayudantes-dialogo.js` y `constantes-dialogo.js` (el hueco de los diálogos), y `ui/api.js` (`createApi`) y `ui/dialog.js` (`createDialogs`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge y la da por cogida con `cogidas`.

La llamada al bridge (`ayudantes-bridge.js`: la ruta de la issue, con su id escapado, y lo que lleva) tiene unitarias y mutantes; el cuerpo del diálogo y el cableado no son lógica pura y llevan unitarias con el DOM simulado y el e2e.

Las pruebas encuentran cada pieza por su marca `data-marca` o por el `data-release` del botón; las del diálogo, por las suyas (`dialogo`, `aceptar`, `cancelar`…); el aviso de la app, por la suya (`aviso`). El e2e no mira textos.

## Estilos

`devolver-a-la-cola.css`: el cuerpo del diálogo (la issue en su caja, con el número en letra fija, y la frase de debajo). Ya no están en `web/src/issues/issues.css`. La frase (`.iss-dlg-p`) viene del compartido de incidencias (`compartido/ventana.css`), porque la usan también resolver-issue y escalar-issue.

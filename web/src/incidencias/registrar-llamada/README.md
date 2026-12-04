# registrar-llamada (web)

Registrar una llamada al centro desde «Otras acciones» de la pantalla de trabajo de una issue, también si espera a un tercero. La ventana pide el teléfono y lo que se habló. El teléfono viene propuesto: el de la última llamada de la issue que lo lleve o, si no hay, el de contacto que deja el centro en su descripción («Contact Phone: …»), con una línea que dice de dónde sale. Con teléfono propuesto, el foco va a lo que se habló; sin él, al teléfono.

Un teléfono vale con al menos cinco cifras (los espacios, puntos, guiones y paréntesis no cuentan), con prefijo, espacios, paréntesis, guiones o una extensión. «Guardar llamada» (el que manda Intro) pide el teléfono y lo que se habló; «No responden», solo el teléfono. Si falta algo o el teléfono no vale, dicen qué falta y no guardan; el aviso se va al escribir.

La llamada queda como una nota interna con la etiqueta de llamada de Remedy (atendida o sin respuesta) y el teléfono delante, que es como la pinta Seguimiento; sin respuesta y sin nada más, «Intentamos contactar con el centro y no responden.». Mientras se guarda, los dos botones se apagan, así que se guarda una sola vez aunque se pulse varias. Si el bridge la guarda, la ventana se cierra, Seguimiento se pone al día y avisa de que aún no llega a Remedy; si no, dice su motivo (por ejemplo, una nota de más de 4.000 caracteres) y vuelve a encender los botones. Si la ventana se cierra mientras se guarda (Escape, Cancelar o pulsar fuera), la llamada se termina igual: Seguimiento se pone al día y sale el aviso; y si el bridge no la guarda, el motivo sale en el aviso.

## Cómo se invoca

`crearLlamada(raiz, { api, avisar, alRegistrar })` devuelve `{ abrir(id, entradas, descripcion, alCerrar), cerrar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearLlamada`, con el cliente del bridge; la mesa le pasa su aviso y, en `alRegistrar`, pone al día Seguimiento. `abrir` recibe las entradas de Seguimiento de la issue (para el teléfono de la última llamada) y su descripción, pinta la ventana en `raiz` (con Escape, `alCerrar`) y `cerrar` suelta el Escape. Cerrar la ventana (Cancelar, pulsar fuera sin haber empezado a pulsar dentro, o al guardar) lo hace [abrir-las-acciones](../abrir-las-acciones/), que es quien la abre, como con el resto de las ventanas de la mesa, y llama a `cerrar`.

## De qué depende

- El bridge: `POST /api/issues/:id/notes` ([anotar-issue](../../../../server/incidencias/anotar-issue/)), por el cliente que le pasa la app.
- Del navegador: `FormData` y quién envía el formulario (`submitter`), para saber qué botón se pulsó.
- Compartido de incidencias ([compartido](../compartido/)): el teléfono delante de una nota de llamada, qué etiquetas son de llamada, la nota en el bridge (`ayudantes-bridge.js`), el aviso de lo que falta y los campos de la ventana (`ayudantes-ventana.js`) y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge, y `ayudantes-marcas.js`.

Qué es un teléfono es una copia del de [atender-llamada](../atender-llamada/), que lo usa igual.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-de-la-llamada`, `guardar-llamada`, `no-responden`, `error-de-la-llamada`) o por el nombre de sus campos; el aviso de la app, por la suya (`aviso`). El e2e no mira textos: mira marcas y lo que se envía al bridge.

## Estilos

`registrar-llamada.css`: la ventana, sus campos y el pie, con «Guardar llamada» a la derecha aunque va primero en el código (es el que manda Intro) y Cancelar a la izquierda. El fondo de la ventana (`.iss-modal`) es copia del de `web/src/issues/issues.css` y va en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, manda el suyo y la copia no lo pisa. Las del formulario (`.iss-act-form`, `.iss-act-err` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

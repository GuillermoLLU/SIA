# contactar-centro (web)

Escribir al centro desde «Otras acciones» de la pantalla de trabajo de una issue, en cualquier estado, para las dudas del proceso (épica #140). La ventana, «Contactar con el centro», pide el mensaje, con el foco en él, y avisa de que queda en Seguimiento como nota pública: la verá el centro.

«Enviar al centro» está siempre encendido: sin mensaje, o solo con espacios, dice «Falta: Mensaje al centro.» y no envía; escribir quita el aviso. Mientras envía se apaga, así que va una sola vez aunque se pulse varias. El mensaje, sin espacios a los lados, queda como nota pública en Seguimiento; si el bridge la guarda, la ventana se cierra, Seguimiento se pone al día y avisa de que, cuando se conecte SIGLO, le llegará al centro y la issue pasará a Pendiente (cliente). Si no, dice su motivo (por ejemplo, un mensaje de más de 4.000 caracteres) y vuelve a encenderse. Si la ventana se cierra mientras envía (Escape, Cancelar o pulsar fuera), se termina igual; y si el bridge no la guarda, el motivo sale en el aviso.

## Cómo se invoca

`crearContacto(raiz, { api, avisar, alAnotar })` devuelve `{ abrir(id, alCerrar), cerrar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearContacto`, con el cliente del bridge; la mesa le pasa su aviso y, en `alAnotar`, pone al día Seguimiento. `abrir` pinta la ventana en `raiz` (con Escape, `alCerrar`) y `cerrar` suelta Escape. Cerrar la ventana (Cancelar, pulsar fuera sin haber empezado a pulsar dentro, o al enviar) lo hace [abrir-las-acciones](../abrir-las-acciones/), que es quien la abre, como con el resto de las ventanas de la mesa, y llama a `cerrar`.

## De qué depende

- El bridge: `POST /api/issues/:id/notes` ([anotar-issue](../../../../server/incidencias/anotar-issue/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la nota en el bridge (`ayudantes-bridge.js`), el aviso de lo que falta (`ayudantes-ventana.js`) y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge, y `ayudantes-marcas.js`.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-del-contacto`, `mensaje-al-centro`, `enviar-al-centro`, `error-del-contacto`); el aviso de la app, por la suya (`aviso`). El e2e no mira textos.

## Estilos

`contactar-centro.css`: la ventana, el mensaje con su aviso y el pie. El fondo de la ventana (`.iss-modal`) es copia del de `web/src/issues/issues.css` y va en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, manda el suyo y la copia no lo pisa. Las del formulario (`.iss-act-form`, `.iss-act-err` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

# jira-resuelto (web)

Lo que se hace con una issue tuya pendiente cuyo Jira de escalado ya está resuelto: establecer el diagnóstico o reabrir el escalado, con los botones grandes «Establecer diagnóstico» y «Reabrir escalado» de su pantalla de trabajo, que [acciones-de-la-issue](../acciones-de-la-issue/) pone en lugar de Reclamar respuesta cuando el vigía de los Jira lo da por resuelto.

Las dos ventanas enseñan arriba lo que dice su Jira mientras se escribe: su clave, su estado, cuándo se resolvió, el enlace a Jira, su resumen, el comentario de cierre y, desplegable, su detalle (prioridad, tipo, equipo, asignado, cuándo se abrió, la descripción y los últimos comentarios). Mientras llega dice «Mirando su Jira…»; si no se puede leer, su motivo (o «No se ha podido leer su Jira.»).

- **Establecer diagnóstico:** propone como diagnóstico el comentario de cierre del Jira («Diagnóstico del escalado de ERA-1: …»), con el foco en él, sin pisar lo que ya se haya escrito. Queda como nota [DIAGNOSTICO] en Seguimiento y en Remedy, y la incidencia vuelve a En curso.
- **Reabrir escalado:** pide por qué no convence la solución. En Remedy queda la nota [ACTUALIZAR ESCALADO] con el motivo; con el Sandbox, además, el Jira vuelve a un estado abierto y se le comenta.

El botón está siempre encendido: sin texto, o solo con espacios, dice lo que falta («Falta: el diagnóstico.» o «Falta: por qué no convence la solución.») y no envía; escribir quita el aviso. Mientras envía se apaga, así que va una sola vez aunque se pulse varias. Si el bridge lo hace, la ventana se cierra, la issue se vuelve a abrir con lo nuevo y avisa de lo hecho (o el aviso del bridge); si no, dice su motivo y vuelve a encenderse. Si la ventana se cierra mientras envía, se termina igual; y si el bridge no lo deja, el motivo sale en el aviso.

## Cómo se invoca

`crearJiraResuelto(raiz, { api, avisar, alHacer })` devuelve `{ diagnosticar(issue, alCerrar), reabrir(issue, alCerrar), cerrar() }`. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge, y le pasa su aviso y, en `alHacer(id)`, volver a abrir la issue con [abrir-la-issue](../abrir-la-issue/). Cada modo pinta su ventana en `raiz` (con Escape, `alCerrar`) y pide su Jira; `cerrar` suelta Escape. Cerrar la ventana lo hace [abrir-las-acciones](../abrir-las-acciones/), que es quien la abre, como con el resto de las ventanas de la mesa, y llama a `cerrar`.

## De qué depende

- El bridge: `GET /api/issues/:id/jira` ([ver-jira-de-la-issue](../../../../server/incidencias/ver-jira-de-la-issue/)), `POST /api/issues/:id/diagnose { text }` ([diagnosticar-escalado](../../../../server/incidencias/diagnosticar-escalado/)) y `POST /api/issues/:id/reopen { reason }` ([reabrir-escalado](../../../../server/incidencias/reabrir-escalado/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la issue en el bridge (`ayudantes-bridge.js`), el aviso de lo que falta (`ayudantes-ventana.js`), la fecha (`ayudantes-fechas.js`) y los estilos del código (`codigo.css`) y del fondo y el formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja en el workspace del bridge la foto con la issue pendiente y su Jira de prueba resuelto (`jira-prueba.json`), y la da por cogida con `cogidas`.

La lógica pura (`ayudantes-reglas.js`: qué se avisa al acabar) y lo que pinta (`ayudantes-vista.js`) llevan unitarias y mutantes; lo demás, unitarias de cómo se abre, se escribe y se envía. La de Escape va en su propio fichero (`escape.test.js`), porque `onEscape` escucha en el primer documento que ve.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-del-jira-resuelto`, `lo-del-jira`, `mirando-el-jira`, `su-jira`, `sin-jira`, `lo-que-se-escribe`, `hacerlo`, `error-del-jira-resuelto`) y las acciones por su `data-act`. El e2e no mira textos.

## Estilos

`jira-resuelto.css`: la ventana, lo de su Jira arriba (su resumen, el comentario de cierre y el detalle desplegable). El fondo de la ventana (`.iss-modal`) y las del formulario (`.iss-act-form`, `.iss-act-err` y `.iss-field`) vienen del compartido de incidencias (`compartido/ventana.css`).

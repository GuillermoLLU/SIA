# seguir-escalados (web)

La tarjeta Seguimiento de la mesa: las pendientes de terceros, las tuyas o los escalados de todo el equipo, con «Mías · Equipo» en su cabecera, cuántas hay y «Refrescar».

- **Mías** (la de serie): tus pendientes, con el Jira de su escalado si lo tienen. Salen doce como mucho, aunque se cuentan todas. Sin ninguna, «Nada esperando a otros.».
- **Equipo:** los escalados de todo el equipo (pendientes con una clave de Jira), todos, con su dueño («Tuya» en las tuyas, «Sin dueño» si no se sabe). Abajo, cuándo se miraron los Jira de prueba («aún sin mirar» si no se han mirado). Sin ninguno, «Nadie del equipo espera a un Jira.».
- En las dos, las que tienen el Jira resuelto se cierran solas y no salen.

Cada fila enseña la criticidad, el centro, el origen (SGA o SISU), a quién espera (la clave y el estado de su Jira, o el motivo de Remedy), la marca de traspasada con quién, cuándo y por qué, el texto, y los días sin moverse en su color: hasta 2 bien, de 3 a 6 se alarga y desde 7 hay que mirarla. Al pasar por encima, debajo de los días:

- En Mías, «Traspasar», si la tienes cogida en SIA: abre el traspaso de esa issue.
- En Equipo, el enlace a su Jira, si hay base de Jira, y «Reasignar», si es de otro: abre la reasignación de ese escalado.

Mientras se abre la ventana, el botón se apaga, así que se abre una sola aunque se pulse varias veces. Si no se puede abrir, avisa en rojo con su motivo y vuelve a encender el botón.

## Cómo se invoca

`crearSeguimientoDeEscalados(raiz, { refrescar, avisarDelFallo, alElegir, alTraspasar, alReasignar })` devuelve `{ tarjetaHtml({ mias, escalados, ahora }), soltar() }`. La composición (`web/src/main.js`) se la da tal cual a la mesa (`web/src/issues/issues-view.js`, aún sin migrar), porque no usa el bridge. La mesa le pasa:

- su raíz y su aviso de fallos;
- el botón de Refrescar de [mirar-los-jira](../mirar-los-jira/) (`refrescar`), para la cabecera;
- cómo repintarse al elegir Mías o Equipo (`alElegir`);
- cómo abrir el traspaso (`alTraspasar(id)`) y la reasignación (`alReasignar(id)`), que son [traspasar-issue](../traspasar-issue/) y [reasignar-escalado](../reasignar-escalado/).

La mesa pinta la tarjeta que le da `tarjetaHtml`, con sus pendientes (`mias`), los escalados del equipo con cuándo se miraron sus Jira (`escalados`, tal como los da `GET /api/issues`) y la hora (`ahora`). La feature escucha en la raíz de la mesa los clics en las pestañas y en los botones de las filas, y `soltar()`, al salir de Issues, deja de escuchar.

Abrir una issue al pulsar su fila lo hace la mesa, como en sus otras columnas (por su `data-id`). La caja de la marca de traspasada la coloca también la mesa (`web/src/issues/tip.js`), que lo hace con todas las de su raíz.

## De qué depende

- El bridge, por la mesa: los escalados vienen con la mesa (`GET /api/issues`, [ver-mesa](../../../../server/incidencias/ver-mesa/)).
- Compartido de incidencias ([compartido](../compartido/)): los nombres de las criticidades y de los motivos (`constantes.js`) las fechas (`ayudantes-fechas.js`: el día y la hora de una fecha de Remedy y de una ISO, y cuándo frente a hoy) y el pie de una tarjeta (`pie-de-tarjeta.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con dos pendientes escaladas en el workspace del bridge, una tuya cogida (`cogidas`) y otra de un compañero.

Es copia de la mesa (`web/src/issues/`, aún sin migrar), que la sigue usando en sus otras columnas:

- la fila de una issue con su criticidad, su origen y la marca de traspasada (`ayudantes-fila.js`, de `parts.js`), que también copia [ver-relacionadas](../ver-relacionadas/).

Los días sin moverse con su nivel (`ayudantes-reglas.js`) ya no están en `format.js`: los usa también [acciones-de-la-issue](../acciones-de-la-issue/) en «Reclamar respuesta», que lleva su copia.

La lógica pura (`ayudantes-reglas.js`: los días sin moverse con su nivel, las mías con su Jira y sin las de Jira resuelto) lleva unitarias y mutantes; la de las fechas, en el compartido.

Las pruebas encuentran las pestañas por su `data-follow`, los botones por su `data-desk-transfer` y `data-esc-reassign`, las filas por su `data-id` dentro de `data-list="waiting"`, y la ventana del traspaso por su marca `data-marca` (`ventana-del-traspaso`). El e2e no mira textos.

## Estilos

`seguir-escalados.css`:

- Son suyos, y ya no están en `web/src/issues/issues.css`: las pestañas, el motivo, el Jira, el dueño, los días sin moverse, las filas de Seguimiento y sus acciones al pasar por encima.
- Son copia de los de la mesa, que los sigue usando: la tarjeta y su cabecera, la columna con su scroll, la lista, la fila, su criticidad, su centro, su origen, su texto, la marca de traspasada con su caja y el vacío. Van en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, mandan los suyos, así que una copia no pisa nunca una regla de la mesa (como el aviso en rojo de coger-siguiente o el relleno de sus columnas).

Dónde va la tarjeta en la rejilla de la mesa (`[data-list="waiting"]`) lo decide la mesa.

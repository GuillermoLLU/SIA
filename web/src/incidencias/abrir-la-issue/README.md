# abrir-la-issue (web)

Abrir una issue desde la mesa: al pulsar su fila (en En curso, Resueltas o Seguimiento), la pide al bridge y, al llegar, pinta su pantalla de trabajo con lo que le da cada pieza y monta su chat.

- **Una vez:** mientras se abre una, pulsar otra vez una fila (o una doble pulsación) no la vuelve a pedir.
- **Si falla:** avisa en rojo con su motivo y se queda donde estaba.
- **Al abrirla:** cierra antes el chat de la que estaba abierta, sube la mesa arriba del todo y, si no espera a un tercero, monta el chat de la issue en su hueco. Cuando el chat arranca, lo avisa para que la tarjeta de datos se pliegue.
- **La issue abierta:** la última que ha abierto, que da `abierta()`; ninguna hasta abrir una y, si la siguiente no se puede abrir, sigue la que estaba.
- **Si es tuya:** la cogió alguien en SIA y está en tu mesa como cogida por ti; con eso, la cabecera, las acciones grandes y las Relaciones (el icono de quitar enlace y las cajas + para buscar y añadir relaciones) enseñan lo que puedes hacer.

## Cómo se invoca

`crearApertura(raiz, { api, pantalla, seguimiento, piezas, alArrancarElChat, abrirChat, laMesa, alAbrir, avisarDelFallo })` devuelve `{ abrir(id), abierta(), cerrarElChat() }`. La composición (`web/src/main.js`) la crea al montar la mesa con:

- `api`: el cliente del bridge de la app (`ui/api.js`), con el que pide la issue (`GET /api/issues/:id`, [ver-issue](../../../../server/incidencias/ver-issue/)).
- `pantalla`: la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)), que pinta lo que le da y tiene el hueco del chat.
- `seguimiento`: la conversación y su pestaña ([ver-seguimiento](../ver-seguimiento/)).
- `piezas`: lo que pinta cada feature: la barra de escribir ([escribir-nota](../escribir-nota/)), la tarjeta de datos ([datos-de-la-issue](../datos-de-la-issue/)), el Detalle ([detalle-de-la-issue](../detalle-de-la-issue/)), las Relaciones ([ver-relacionadas](../ver-relacionadas/)) y la cabecera, la de escalada y las grandes ([acciones-de-la-issue](../acciones-de-la-issue/)).
- `alArrancarElChat`: plegar la tarjeta de datos.
- `abrirChat(hueco, issue)`: el chat de la issue ([chat-de-issue](../../asistente/chat-de-issue/)), que devuelve `{ dispose }`.
- `laMesa()`: la mesa que tiene el panel ([ver-la-mesa](../ver-la-mesa/)), para saber si la issue es tuya.
- `alAbrir()`: lo que hace la composición al abrirla, con la issue ya en `abierta()`: dejar el panel, cerrar la ventana de una acción y esconder la caja de [ver-el-traspaso](../ver-el-traspaso/).
- `avisarDelFallo(mensaje)`: el aviso en rojo.

Lo que devuelve lo usa la composición: `abrir(id)` para abrir la que le toca al coger la siguiente ([coger-siguiente](../coger-siguiente/)) volver a abrir la que me quedo con la issue abierta ([reasignar-escalado](../reasignar-escalado/)) y abrir otra incidencia de la familia con doble clic en su nodo ([ver-relacionadas](../ver-relacionadas/)); `abierta()`, para darle la issue abierta a [devolver-a-la-cola](../devolver-a-la-cola/), [editar-nota](../editar-nota/) y [abrir-las-acciones](../abrir-las-acciones/); y `cerrarElChat()` antes de pintar el panel.

## De qué depende

- El bridge: una issue con su seguimiento y su familia (`GET /api/issues/:id`), con su acceso (`ayudantes-bridge.js`: `issueDelBridge`).
- Compartido de incidencias ([compartido](../compartido/)): la ruta de una issue en el bridge (`ayudantes-bridge.js`, `deLaIssue`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`, con un `fetch` falso, que hace de bridge), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una issue tuya en el workspace del bridge.

La lógica pura (`ayudantes-reglas.js`: si es tuya), lo que da a la pantalla (`ayudantes-partes.js`) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; abrirla al pulsar una fila, el chat, el fallo y no repetir, unitarias con el DOM simulado y el e2e, que cuenta las peticiones de la issue al bridge.

Las pruebas encuentran las filas por su `data-id`, y la pantalla, el hueco del chat y el panel por su marca `data-marca` (`pantalla-de-trabajo`, `hueco-del-chat`, `la-mesa`). El e2e no mira textos.

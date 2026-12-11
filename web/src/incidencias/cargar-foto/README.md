# cargar-foto (web)

Cargar la foto de las issues con el CSV de la consulta de Remedy, cuando no hay Remedy conectado (con él, las issues salen de Remedy y no se ofrece: el bridge lo rechazaría con un 409). Se carga desde la mesa: con «Cargar CSV» cuando aún no hay incidencias, y con la fecha de los datos de la tarjeta Hoy, que también carga otro. La fecha sale en rojo, con el icono de recargar, si la foto no es de hoy.

Las dos son una etiqueta con la entrada de fichero escondida, que propone solo `.csv`. Elegir un fichero lo sube tal cual al bridge, con su nombre. Mientras sube, las dos dicen «Cargando…» y la entrada está apagada, así que no se carga otro a la vez. Si el bridge la guarda, avisa «Foto cargada: N incidencias.»; si no (no es un `.csv`, le faltan columnas de la consulta, no trae ninguna del grupo o ya se está cargando otro), avisa en rojo con su motivo. En los dos casos, después, la mesa se pone al día. Sin fichero elegido no hace nada.

Mientras se elige el fichero, la mesa no se repinta sola: el fichero llegaría a una entrada que ya no está en la página. Se vuelve a repintar al elegirlo o al volver a la ventana.

## Cómo se invoca

`crearCarga(raiz, { api, avisar, avisarDelFallo, alEmpezar, alCargar })` devuelve `{ botonHtml(remedy), fechaHtml({ date, stale }, remedy), eligiendo() }`. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge, y le pasa la raíz de la mesa, su aviso y el de los fallos, cómo repintarse al empezar a cargar (`alEmpezar`) y cómo ponerse al día al acabar (`alCargar`).

- `botonHtml(remedy)`: «Cargar CSV», que el panel de la mesa ([ver-la-mesa](../ver-la-mesa/)) pinta cuando aún no hay incidencias; con Remedy conectado (`remedy`, de la mesa), nada.
- `fechaHtml({ date, stale }, remedy)`: la fecha de los datos, con de cuándo es la foto y si no es de hoy (con Remedy conectado, solo la fecha, sin cargar nada al pulsarla: los datos de Remedy se leen cada 5 minutos), que el panel de la mesa saca de la mesa y da a la tarjeta Hoy ([ver-mi-dia](../ver-mi-dia/)) para su título.
- `eligiendo()`: si se está eligiendo un fichero, para que la mesa no se repinte sola mientras tanto.

## De qué depende

- El bridge: `POST /api/issues/csv?name=<fichero>` ([cargar-foto](../../../../server/incidencias/cargar-foto/)), que valida el fichero y guarda la foto, por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): el icono de recargar (`RECARGAR`, en `constantes-iconos.js`), que comparte con [mirar-los-jira](../mirar-los-jira/) y [ver-backlog](../ver-backlog/); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Del navegador: la entrada de fichero y el foco de la ventana al cerrar el diálogo de elegirlo.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`, al que las unitarias dan su propio `fetch` falso, que apunta la dirección y el fichero tal cual), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), sin foto, y el CSV de la consulta con una issue.

No tiene lógica pura (solo las dos etiquetas, la subida al bridge y el cableado), así que no lleva mutantes.

Las pruebas encuentran cada etiqueta por su marca `data-marca` (`cargar-csv`, `fecha-de-la-foto`) y la entrada por su `data-csv`. El e2e no mira textos.

## Estilos

`cargar-foto.css`: «Cargar CSV» de la mesa vacía (también encima), la fecha de los datos (al día y sin actualizar, también encima) y las dos mientras cargan (más claras; «Cargar CSV», además, con el cursor de espera). La fecha (`.iss-date`) es solo suya: el botón de recargar del Backlog lleva sus propios estilos (`.bl-reload`, en [ver-backlog](../ver-backlog/)).

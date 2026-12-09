# ver-resumen (web)

La pestaña «Resumen» de Métricas: cómo está lo abierto ahora y cómo va lo recibido mes a mes. Sale en Servicio y en Técnicas; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **En qué estado está:** la corona de lo abierto ahora que se abrió hasta el final del periodo (también antes de él), por su estado (Asignada, Pendiente de proveedor, Pendiente de cliente, En curso y, si hay alguna, Pendiente por otro motivo), con el total y el IDMTTR (lo que mueven el MTTR esas abiertas: la suma de su edad menos el MTTR, entre cuántas son); la tarjeta entera lleva a Backlog. Arriba, el selector de SISU y SGA; con Ctrl+clic, una corona por sistema.
- **A vigilar:** de lo de la corona, cuántas van fuera de plazo, sin tocar, con más de 15 días, reabiertas, críticas y PRIO; clic en una para filtrar.
- **El último mes del periodo:** lo recibido en él (incidencias, MTTR, % dentro de SLA, %IQA y uso de la IA), que lleva a «SLA y calidad», y lo abierto por prioridad, en barras que filtran toda la página.
- **Mes a mes:** lo recibido en cada mes del periodo (el primero y el último, solo con sus días dentro de él): abiertas, entrantes, entrantes y resueltas por día, MTTR, % dentro de SLA, %IQA y uso de la IA, con una flecha frente al mes anterior (en verde si mejora) y, al final, la media del año fiscal en curso, con la que se compara cada cifra.
- **Comparando:** una corona, A vigilar y unas cifras del último mes por lado, y mes a mes con una fila por lado.

Comparar el periodo con otro no es esta pestaña: es [comparar-periodos](../comparar-periodos/), que la vista pinta arriba.

## Cómo se invoca

`crearPestanaResumen(t)` devuelve la pestaña, que pinta su HTML con `(filas)`, las filas de lo que se mira. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos, la rejilla, centrarse en una fila…), que crea la vista de Métricas. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.resumen`.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `decimal`, `enPorcentaje`, `duracion`, `conRaya` y `duracionConSigno`), el MTTR (`horasDe`, `mttrDe` e `idmttr`), las cifras de IA (`cifrasDeIa`), el rango en palabras (`rangoEnPalabras`), el selector de SISU y SGA (`sistemasComparados`, `deUnSistema` y `selectorDeSistemas`), la marca de reabierta (`REABIERTA`), los días de una antigua (`DIAS_PARA_VIEJA`), los minutos de un día (`DIA`) y la tabla (`tabla`); y su hoja de la corona sin incidencias.
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

La corona, A vigilar, el último mes y mes a mes salieron de `web/src/metrics/tabs/resumen.js` con la pestaña. [ver-backlog](../ver-backlog/) lleva su propia corona, que se pincha para filtrar por estado; la de aquí no filtra y lleva a Backlog. Las cifras de un periodo (`ayudantes-cifras.js`) también las usa [comparar-periodos](../comparar-periodos/), que lleva su copia. Lo que va fuera de plazo (abierta, sin pasar a En curso y pasado el plazo de su prioridad) y lo antiguo (más de 15 días abierta), en `ayudantes-plazos.js`, salen de `web/src/metrics/backlog.js` y de las herramientas comunes, que ya no los usaban; [ver-backlog](../ver-backlog/) lleva su copia. Las dos se aplican solo a lo abierto, así que no miran si lo está.

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`resumen.test.js`, con `pruebas/ayudantes.js` y `pruebas/constantes.js`), que ejecutan las celdas, las cifras y lo que filtra cada parte, y comparan con lo esperado (`pruebas/constantes-salidas.js`): de un lado, comparando empresas, comparando SISU y SGA, sin nada abierto, con filtros elegidos, desde el primer mes, un año fiscal de un mes, con solo lo reciente abierto, un mes en el que solo se resolvió, un lado sin nada, un periodo con un mes antes y un mes igual que el anterior, con incidencias justo en el cambio de mes y al final del periodo, una abierta justo en el plazo de su prioridad, otra empezada en el minuto 0, una prioridad sin plazo y una abierta con justo 15 días. Todo lleva mutantes, salvo uno equivalente: frente a la media del año, mejor compara con `>`, y con `>=` da lo mismo porque antes se descarta que sean iguales. El e2e abre la pestaña en Servicio con un CSV inventado de tres incidencias, una abierta.

Las pruebas encuentran la corona y A vigilar por su marca `data-marca` (`corona-del-resumen` y `a-vigilar`) y las vistas y las pestañas por su `data-face` y `data-tab`.

## Estilos

`ver-resumen.css`: la fila de la media fiscal y los bloques de cada mes comparando (`.mt-fy`, `.mt-mm-s0`, `.mt-mm-s1`, `.mt-mm-mo` y `.mt-mm-side`), A vigilar (`.mt-st`, `.mt-st-item`, `.mt-st-watch` y, comparando, `.mt-res-watch`) y, copiadas de las de [ver-backlog](../ver-backlog/), que también las usa, la columna apilada (`.mt-stackcol`) y la corona comparando (`.mt-dn-cmp`, `.mt-dn-rings`, `.mt-dn-fig`, `.mt-dn-head` y `.mt-dn-sum`); y, copiadas de las de [ver-rendimiento](../ver-rendimiento/), que también las usa, las barras horizontales que filtran (`.mt-hb`, `.mt-hb-row`, con su nombre, `.mt-hb-x`, su barra, `.mt-hb-track`, y su cifra, `.mt-hb-v`). Antes, la hoja de la corona sin incidencias del compartido. El resto usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores.

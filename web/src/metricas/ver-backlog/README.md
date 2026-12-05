# ver-backlog (web)

La pestaña «Backlog» de Métricas: cómo está lo abierto ahora, a fecha de la última carga y sea cual sea el periodo. Sale en Servicio y en Técnicas; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **De un lado:**
  - a la izquierda, la corona de lo abierto que se abrió hasta el final del periodo (también antes de él), por su estado, con el total y el IDMTTR; clic en un estado para filtrar, sin que el filtro de situación la recorte. Arriba, el selector de SISU y SGA; con Ctrl+clic, una corona por sistema. Debajo, los meses en los que se abrió algo que sigue abierto: cuántas de cada mes y el MTTR de lo recibido en él, en verde por debajo del objetivo de 69 h y en rojo por encima; clic en un mes para filtrar;
  - a la derecha, la evolución del backlog;
  - debajo, las tablas de lo pendiente: en qué situación está y desde cuándo (con lo que conviene vigilar), por prioridad y tarjeta, por módulo en qué situación y desde cuándo (los 12 con más y «Resto»), las escaladas por proyecto Jira y desde cuándo y por centro desde cuándo (los 10 con más y «Resto»). Se miran sobre lo abierto ahora de los lados que se miran, se abriera cuando se abriera.
- **Comparando:** una corona por lado, las cifras (días de entrada acumulados, sin tocar, fuera de plazo, con más de 15 días y escaladas; por persona si se comparan personas), los meses con una barra por lado, la evolución, cómo se reparte lo pendiente de cada uno y cómo está, en verde quien va mejor en lo que depende de él.
- **Quién tiene qué:** lo abierto ahora de cada persona (Asignada, En curso, Pendiente, críticas, PRIO, sin iniciar y fuera de plazo, esperando a un tercero o al cliente, con más de 15 días y sin cambios en 5 días) y el total; clic en una persona para ver todas las métricas solo de ella.
- **Lo que se descarga:** deja en lo que exporta la vista (`ui.hoySheet`) la sábana de lo abierto, de la más reciente a la más antigua por apertura, con el título del guion en adelante y el estado sin su motivo.

Las explicaciones de las tablas van en el tooltip de su título, también en el informe de Exportar PDF.

## Cómo se invoca

`crearPestanaBacklog(t)` devuelve la pestaña, que pinta su HTML con `(filas)`, las filas de lo que se mira. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos con la matriz, la tabla de cada lado, la evolución, las filas de prioridad y lo que más tiene, lo que se escaló…), que crea la vista de Métricas. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.backlog`.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `decimal`, `enPorcentaje`, `duracion`, `duracionConSigno` y `enEspanol`), el MTTR (`horasDe`, `mttrDe` e `idmttr`), el selector de SISU y SGA (`sistemasComparados`, `deUnSistema` y `selectorDeSistemas`), la marca de reabierta (`REABIERTA`), los días de una antigua (`DIAS_PARA_VIEJA`), los minutos de un día (`DIA`), la sábana (`COLUMNAS_DE_LA_SABANA` y `tituloTrasElGuion`) y el título de una sección (`seccion`).
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

Todo salió de `web/src/metrics/tabs/hoy.js` y `backlog.js`, la antigua Foto de hoy, que ya no va sola: su corona se partió entre esta pestaña y el Resumen, que lleva la suya ([ver-resumen](../ver-resumen/)). Las antigüedades (`edades`, en `ayudantes-calculos.js`) son copia de las de `web/src/metrics/backlog.js`, que se borraron porque ya no las usaba nadie más. Lo que va fuera de plazo y lo antiguo (`ayudantes-plazos.js`) salen de `web/src/metrics/backlog.js` y de las herramientas comunes, que ya no los usaban, y [ver-resumen](../ver-resumen/) lleva su copia; aquí también se aplican solo a lo abierto. Las filas por tarjeta (`ayudantes-tarjetas.js`, con SGA, SISU y PRIO en `TARJETAS`, `constantes.js`) son copia de las de las herramientas comunes, que ya no las tienen; [ver-slas](../ver-slas/) lleva la suya, con «Sin tarjeta».

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`backlog.test.js`, con `pruebas/ayudantes.js`, `pruebas/ayudantes-sabana.js` y `pruebas/constantes.js`), que ejecutan las filas de cada matriz, de cada tabla y de cada lado, y comparan con lo esperado (`pruebas/constantes-salidas.js`): de un lado, comparando empresas y por persona, comparando SISU y SGA, sin nada abierto, con alguna pendiente por otro motivo, sin escaladas, sin la fecha del último cambio, con un mes y una persona elegidos y al límite (un lado sin nada abierto, un mes justo en el objetivo de MTTR, otro sin nada de un lado, el IDMTTR negativo y a cero, una abierta justo al final del periodo, una sin cambios justo 5 días, una justo en el plazo de su prioridad, otra empezada en el minuto 0, una prioridad sin plazo y una abierta con justo 15 días). También miran qué se mira sin filtro y que la vista vuelve a su periodo, y la sábana. Todo lleva mutantes, salvo dos equivalentes: quién va mejor compara con `<`, y el tono del MTTR de un mes con `>`; con `<=` y `>=` da lo mismo porque antes se descarta que sean iguales. El e2e abre la pestaña en Servicio con un CSV inventado de tres incidencias, una abierta.

Las pruebas encuentran la corona, los meses y quién tiene qué por su marca `data-marca` (`corona-del-backlog`, `meses-con-abiertas` y `quien-tiene-que`) y las vistas y las pestañas por su `data-face` y `data-tab`.

## Estilos

`ver-backlog.css`: el total de los meses y sus barras (`.mt-mm-total`, `.mt-mm-n`, `.mt-mm-t` y, los no elegidos, `.mt-mm-off`), quien va mejor en cómo está lo pendiente (`.mt-pend2`) y, copiadas de las de [ver-resumen](../ver-resumen/), que también las usa, la columna apilada (`.mt-stackcol`) y la corona comparando (`.mt-dn-cmp`, `.mt-dn-rings`, `.mt-dn-fig`, `.mt-dn-head` y `.mt-dn-sum`). El resto usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores.

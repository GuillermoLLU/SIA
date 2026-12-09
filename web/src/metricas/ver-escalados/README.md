# ver-escalados (web)

La pestaña «Escalados» de Métricas: qué escalamos y a quién. Sale en Servicio y en Técnicas; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **Dos modos:** lo escalado que sigue abierto, a fecha de la última carga y sea cual sea el periodo («Abiertas ahora»), y lo escalado y resuelto en el periodo («Del periodo»). En Servicio y en Equipo, solo lo del periodo y sin selector; llegando desde el Resumen o desde Backlog, la vista abre lo abierto ahora.
- **Las cifras:** incidencias escaladas, las Sin Jira (que al pincharlas filtran la pestaña), THesc medio, Tesc medio (con el Jira aún sin resolver, hasta la última carga), la antigüedad media o el tiempo total medio y el IDMTTR: lo que mueven el MTTR del periodo.
- **Proyectos Jira frente a la media:** THesc, Tesc y el tiempo total de todo lo escalado a Jira y, al pinchar proyectos (uno, o hasta 8 con Ctrl+clic), la barra de cada uno, cuánto se aparta de la media (en rojo si tarda más, en verde si tarda menos) y la pestaña filtrada por ellos.
- **El desglose de tiempos de escalado**, agrupado por proyecto Jira, módulo o centro.
- **Malos escalados:** cada cambio de equipo, o dónde se descartó el Jira, con cuántas (clic para filtrar toda la página), y sus incidencias, con enlace a Remedy.
- **Lo que se descarga:** deja en lo que exporta la vista (`ui.escSheet`) la sábana de lo escalado, de la más antigua a la más reciente por apertura, con su proyecto Jira, sus tiempos y su IDMTTR.
- **Comparando** no compara: se ve solo el primer lado, y lo dice.

## Cómo se invoca

`crearPestanaEscalados(t)` devuelve la pestaña, que pinta su HTML con `(filas)`, las filas del periodo. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos con la tabla de cada agrupación, la rejilla, la pregunta de la pestaña, lo escalado, lo resuelto, lo que no tiene clave…), que crea la vista de Métricas; `t.ui` trae lo elegido (`escNow`, `escBy`, `escNoJira`, `jiraPick` y `periodOnly`) y recibe los proyectos que se ven (`jiraShown`) y la sábana (`escSheet`). La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.escalados`.

Lo que cambia entre lo abierto y lo del periodo (qué incidencias cuentan, de dónde salen, cuáles son Sin Jira y malos escalados, los grupos del desglose, la columna de tiempo de la sábana y los textos) va en dos modos, `ABIERTAS` y `DEL_PERIODO` (`constantes-modos.js`), que la pestaña elige una vez.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `duracion` y `duracionConSigno`), el MTTR (`horasDe`, `mttrDe` e `idmttr`), el periodo en palabras (`periodoEnPalabras`), en el tooltip de «Del periodo», y la sábana (las columnas comunes, `COLUMNAS_DE_LA_SABANA`, el número de la incidencia, `idDeLaIncidencia`, y el título tras el guion, `tituloTrasElGuion`).
- Compartido global: `ui/html.js` (`esc`); y, solo en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

Los tiempos de escalado, el Tesc, el IDMTTR de un grupo (`ayudantes-tiempos.js`), la comparativa de proyectos Jira y cuánto se aparta un tiempo de la media (`ayudantes-jira.js`) salieron de `web/src/metrics/resolution.js` con la pestaña, que ya no los usaba nadie más; el IDMTTR de un grupo también lo usa [ver-pendiente-de-cliente](../ver-pendiente-de-cliente/), que lleva su copia. La marca de mal escalada y la dirección de Remedy (`constantes.js`) son copia de las del modelo y de la sábana de `web/src/metrics`, que también las usan; la de Jira abierto, que el motor ya no usa, la lleva también [ver-tiempos](../ver-tiempos/), con su copia; y el máximo de proyectos que se comparan (`JIRA_MAX`), del de `web/src/metrics/resolution.js`, con el que la vista elige los proyectos al pinchar. Las columnas de escalado del desglose (THesc, Tesc, Tesc-r, antigüedad e IDMTTR) son de la tabla de los gráficos de Métricas, que la pestaña rellena con lo suyo.

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`escalados.test.js`, con `pruebas/ayudantes.js` y `pruebas/constantes.js`), que registran qué filas se piden, ejecutan las columnas de la sábana y comparan con lo esperado (`pruebas/constantes-salidas.js`): del periodo, abiertas ahora por módulo, solo del periodo, comparando, uno, dos y ocho proyectos elegidos (con los demás avisando del máximo), las Sin Jira en los dos modos, un filtro de situación, un cambio de equipo elegido, sin tiempos de Jira, una media de menos de un minuto con un proyecto sin THesc y sin nada. Los datos llevan aperturas desordenadas, un THesc de 0 y marcas que no son las de mal escalada. Los cálculos llevan las suyas (`calculos.test.js`, con `pruebas/constantes-calculos.js`), también al límite: un Jira resuelto al instante, creado al abrir o tras la última carga, una reabierta con su resolución, una resuelta en el minuto 0 y una variación de justo un 1 %. Todo lleva mutantes, salvo cuatro equivalentes: el Tesc de una cerrada se recorta si es `>= 0`, y con `> 0` o `>= 1` da lo mismo porque un Tesc de 0 recortado sigue siendo 0; la variación positiva se mira con `> 0`, y con `>= 0` da lo mismo porque antes se descarta el 0; y la escala de los proyectos cae a 1 si no hay tiempos, y con 2 da lo mismo porque entonces todo vale 0. El e2e abre la pestaña en Técnicas desde Backlog, con un CSV inventado, pasa a lo del periodo y agrupa por centro.

Las pruebas encuentran el selector de modo y el de agrupar por su `data-esc-mode` y su `data-esc-by`, y las vistas y las pestañas por su `data-face` y `data-tab`.

## Estilos

`ver-escalados.css`: los malos escalados (`.mt-bad` y `.mt-bad-list`, con sus filas elegidas y apagadas y el resumen cortado), el selector de agrupar (`.mt-esc-by`) y los proyectos Jira frente a la media (`.mt-jc-*`: los botones de cada proyecto, el aviso del filtro y su «Quitar filtro», los tres paneles con sus barras, la media global y su línea). El resto usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores, también el rojo y el verde de la variación (`.mt-up` y `.mt-down`), que comparten las tendencias de los gráficos.

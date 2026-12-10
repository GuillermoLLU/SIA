# ver-tiempos (web)

La pestaña «Análisis tiempos» de Métricas: en qué se va el tiempo de las incidencias. Sale en Técnicas; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **Del periodo** (de partida), lo resuelto de lo recibido en las fechas de arriba, o **Abiertas ahora**, lo que llevan hasta la última carga las que siguen abiertas, con el selector de la primera tarjeta (`data-times-mode`).
- **En qué se va el tiempo:** dos barras, las escaladas y las que no, en la misma escala, con una fila por lado comparando. Cada tramo, en el orden en que pasa: en cola, en curso y esperando al centro (en las escaladas, hasta escalar, por estados si el bridge trae ese reparto y, si no, todo a la cola), y después lo escalado y su cierre en Remedy, o las otras esperas. Una escalada sin sus tres tiempos de Jira queda fuera y la fila dice por qué (ligada a un ticket previo, sin Jira válido, cerrada con el Jira abierto, cerrada en Remedy antes que su Jira o sin datos de Jira). Abierta, lo de desde la última modificación va al estado en que sigue, y lo escalado llega hasta hoy si su Jira sigue sin resolver.
- **Por módulo** (de partida) **o por centro**, con su selector (`data-times-by`): de más a menos tiempo total (y, a igual tiempo, más incidencias), los 15 primeros y el resto en una fila, con su parte del total, su media y en qué se le va el tiempo por estado, y el total. Con un filtro de esa misma dimensión, se ve lo de las demás, apagado. Clic en una fila para filtrar.
- **Problemas comunes:** de más a menos incidencias (y, a igual número, más tiempo), con su parte, su tiempo y sus módulos principales, y «Sin clasificar» al final. Con unos datos de antes, sin problemas comunes, lo dice («reinicia SIA para que el bridge los calcule»).
- **La sábana**, que se exporta desde los tres puntos: las incidencias de las tablas, de la que más tiempo lleva a la que menos, con su título tras el guion, su problema común y su tiempo de resolución o, abiertas, su estado y su antigüedad.

## Cómo se invoca

`crearPestanaTiempos(t)` devuelve la pestaña, que pinta su HTML con `(filas)`, las filas de lo que se mira, y deja la sábana en `t.ui.timesSheet` (`{ list, cols }`), que exporta la vista. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos, la rejilla, la pregunta de la pestaña…), que crea la vista de Métricas, y `t.ui.timesNow` y `t.ui.timesBy` son lo elegido en sus selectores, que pone la vista. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.tiempos`.

Lo que cambia entre lo resuelto y lo abierto (qué incidencias cuentan, su tiempo por estado, su tiempo total, sus fases y los textos) va en dos modos, `RESUELTAS` y `ABIERTAS` (`constantes-modos.js`), que la pestaña elige una vez.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `enPorcentaje` y `duracion`), el periodo en palabras (`periodoEnPalabras`), en el tooltip de «Del periodo», y la sábana (las columnas comunes, `COLUMNAS_DE_LA_SABANA`, y el título tras el guion, `tituloTrasElGuion`); y su hoja de los selectores de la tarjeta, por la fila del selector de en qué se va el tiempo.
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

Las marcas de una incidencia escalada, mal escalada, con el Jira abierto y cerrada antes que su Jira (`constantes.js`) son las del dato que calcula el bridge: la de escalada es copia de la del modelo de `web/src/metrics`, y la de Jira abierto la lleva también [ver-escalados](../ver-escalados/), con su copia.

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`pruebas/ayudantes.js` y `pruebas/constantes.js`) y comparan con lo esperado (`pruebas/constantes-salidas.js`), en los dos modos, comparando, por centro, sin nada, sin Jira traído, sin problemas comunes, con más de 15 módulos y con empates; las fases de lo resuelto y de lo abierto llevan las suyas, también con unos datos de antes, y los límites (un Jira, un reparto o una modificación en el minuto 0, una abierta con una resolución de antes y un tramo justo en el 8 % de la barra, desde el que lleva su tiempo escrito) van en `pruebas/limites.test.js`. Todo lleva mutantes, salvo uno equivalente: el último tramo de una escalada abierta, lo que lleva sin cerrarse en Remedy, toma 0 si no hay dato, tanto con `??` como con `||`, porque los dos acaban en `Math.max(…, 0)`. El e2e abre la pestaña en Técnicas con un CSV inventado, cambia a lo abierto con un doble clic y al desglose por centro.

Las pruebas encuentran el selector de lo resuelto o lo abierto, la gráfica, el desglose y los problemas comunes por su marca `data-marca` (`modo-de-los-tiempos`, `fases-de-los-tiempos`, `tiempos-por-mo`, `tiempos-por-ce` y `problemas-comunes`), los botones por su `data-times-mode` y su `data-times-by`, las filas por su `data-f`, y las vistas y las pestañas por su `data-face` y `data-tab`.

## Estilos

`ver-tiempos.css`: los colores de los tramos (`--mt-svc-*`, en claro y en oscuro, validados para daltonismo), las barras de en qué se va el tiempo (`.mt-svc-*`), la barra de cada módulo o centro partida por estados (`.mt-mo-times` y `.mt-mo-bar`), la tabla de los problemas comunes (`.mt-pc-times`) y la barra de cuántas (`.mt-blist-bar`, copia de la de Pendiente de cliente). Antes, la hoja de los selectores del compartido. El resto de la pestaña usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores.

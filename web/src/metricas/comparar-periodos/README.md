# comparar-periodos (web)

El periodo que se mira frente a otro, arriba de la pestaña, en Métricas. Se abre con el «+» de las fechas (el periodo anterior, hace un año, el mes pasado, el año fiscal o unas fechas en su calendario) y solo mirando un lado; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- Una tarjeta con las seis cifras de lo recibido en cada periodo, del primer lado: incidencias, % de resueltas, MTTR, % dentro de SLA, calidad (%IQA, aún sin datos) y uso de la IA, con la diferencia del primero frente al segundo.
- Cada periodo, con su nombre y sus fechas; si se llama como sus fechas, una sola vez; sin datos, lo dice.
- Si uno dura más que el otro, sus incidencias van en su media para la duración del más corto, para que se puedan comparar.

## Cómo se invoca

`crearComparacionDePeriodos(t)` devuelve la comparación, que pinta su HTML con `({ a, b })`, los dos periodos (`label`, su nombre, y `range`, sus minutos de principio y fin, o nada si no hay datos). `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos, la rejilla…), que crea la vista de Métricas. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.periodos`, y la vista la pinta encima de la pestaña con lo que se compara (`ui.vsPeriod`).

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `decimal`, `enPorcentaje`, `duracion` y `conRaya`), el MTTR (`mttrDe`), las cifras de IA (`cifrasDeIa`) y el rango en palabras (`rangoEnPalabras`).
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

Salió de `web/src/metrics/tabs/resumen.js`, que la pintaba cuando le llegaba otro periodo; es una feature aparte porque se invoca por su propia entrada. Las cifras de un periodo (`ayudantes-cifras.js`) son copia de las de [ver-resumen](../ver-resumen/), que también las usa, y la nota del %IQA (`constantes.js`), de la suya.

Las pruebas unitarias pintan la comparación con un modelo y unas herramientas de prueba (`periodos.test.js`, con `pruebas/ayudantes.js` y `pruebas/constantes.js`), que ejecutan el formato y el valor de cada cifra, y comparan con lo esperado (`pruebas/constantes-salidas.js`): dos periodos de la misma duración, el primero o el segundo más largo, uno sin datos, los dos sin incidencias y uno que se llama como sus fechas, con incidencias justo al principio y al final de un periodo. Todo lleva mutantes, salvo uno equivalente: el más largo se escala con `>`, y con `>=` da lo mismo porque con la misma duración la escala es 1. El e2e abre la comparación en Servicio con un CSV inventado de tres incidencias.

Las pruebas la encuentran por la marca `data-marca` de su título (`frente-a-otro-periodo`) y las vistas por su `data-face`.

## Estilos

No tiene hoja propia: usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`).

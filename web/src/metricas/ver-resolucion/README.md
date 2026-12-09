# ver-resolucion (web)

La pestaña «Resolución» de Métricas: cuánto tardamos en resolver y en qué se va el tiempo, de lo resuelto y en tiempo natural. Sale en Servicio; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **De un lado:**
  - las cifras: resueltas, media de resolución, en menos de 24 h, de 24 a 168 h y de 168 a 360 h, la que más tardó, escaladas y el tiempo esperando a terceros;
  - cuánto tardan: lo resuelto sin escalar, escalado y todo, repartido por tramos de tiempo en tres bloques (menos de 24 h, de 24 a 168 h y más de 168 h), cada uno con su total; clic en una celda para filtrar;
  - mes a mes, por mes de apertura, en ocre lo que va claramente peor que el total con al menos 30 resueltas;
  - en qué se va el tiempo, por prioridad, escalado y tarjeta: lo que pasa de media cada resuelta en cada estado, con su reparto en una barra;
  - y la ficha de los módulos.
- **Comparando:** las cifras de cada lado; cuánto tardan, en verde quien resuelve más en menos de 24 h y menos en más de 168 h; y mes a mes, en verde quien va mejor con al menos 10 resueltas cada uno. Con personas, además, la media de la persona frente a lo que tardaría su equipo en sus mismos módulos y módulo a módulo (sus 15 módulos con más resueltas y el resto en una fila). Entre empresas, sin los módulos. Lo de una empresa frente a una persona va por persona de su equipo.

## Cómo se invoca

`crearPestanaResolucion(t)` devuelve la pestaña, que pinta su HTML con `(filas)`, las filas de lo que se mira. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos, la rejilla, lo resuelto y lo escalado, centrarse en una fila…), que crea la vista de Métricas. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.resolucion`.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `decimal`, `enPorcentaje`, `duracion` y `conRaya`), «claramente peor» y sus umbrales (`claramentePeor`, `MINIMO_DE_INCIDENCIAS` y `MINIMO_PARA_MEJOR`), la media por persona (`porCabeza`), las notas de las tablas (`NOTA_DE_PEOR` y `NOTA_DEL_MES`), las filas por mes (`filasPorMes`), la cabecera de un bloque (`cabeceraDeBloque`), el tono de una celda (`tono` y `TONO_FUERTE`), el título de cada sección (`seccion`), las filas por prioridad, por tarjeta y por mes (`filasPorPrioridad`, `filasPorTarjeta` y `mesesComoFilas`), lo de cada lado comparando (`volumenPorLado`, `nombresDeLosLados` y `notaPorPersona`), la tabla de comparar (`tablaDeComparar`), con su hoja, los nombres de las empresas (`EMPRESAS`), lo que no tiene clave (`sinClave`), lo que se mira sin el filtro de unas dimensiones (`ensanchar`) y la tabla (`tabla`).
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

Lo que se resuelve y se escala (`ayudantes-resolucion.js`) es copia de `web/src/metrics/resolution.js`, que también lo usan otras pestañas; los tramos de cuánto tardan, quién va mejor en ellos, las partes del mes, lo resuelto de cada lado, los módulos de la persona, la media esperada en sus módulos, una persona frente a su equipo y la media con raya eran solo de esta pestaña y salieron de `web/src/metrics` con ella. La marca de escalada (`constantes.js`) es copia de la del modelo. Las piezas de la tabla de reparto (`ayudantes-reparto.js`: la cabecera de cada fila, su clase, quién es y la celda de un tramo) también las usa [ver-slas](../ver-slas/), que lleva su copia.

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`resolucion.test.js`, con `pruebas/ayudantes.js`, `pruebas/constantes.js` y `pruebas/constantes-limites.js`), que ejecutan las celdas, las columnas y la parte de cada lado que les llegan, y comparan con lo esperado (`pruebas/constantes-salidas.js`): de un lado, comparando empresas, una persona frente a su equipo, dos personas, el equipo frente a una persona, sin filas, un mes peor, más de 15 módulos, una persona sin resueltas y los límites (justo 30 resueltas en un mes, el orden de los módulos y una media de 0 minutos). `reparto.test.js` prueba la celda de un tramo con el tono justo en 50 y la de la fila de todas. Todo lleva mutantes, salvo uno equivalente: quién va mejor en un bloque compara con `>`, y con `>=` da lo mismo porque antes se comprueba que las dos partes son distintas. El e2e abre la pestaña en Servicio con un CSV inventado de tres resueltas.

Las pruebas encuentran las tablas por su marca `data-marca` (`cuanto-tardan`, `resolucion-mes-a-mes` y `en-que-se-va-el-tiempo`) y las vistas y las pestañas por su `data-face` y `data-tab`.

## Estilos

`ver-resolucion.css`: la tabla de cuánto tardan (`.mt-ttr`: los bloques, el total, la fila de cada lado y quién va mejor), el ocre de mes a mes (`.mt-res-month`), los colores de cada estado (`.mt-time0` a `.mt-time4`), la tabla de en qué se va el tiempo (`.mt-restime`) y el total de cada bloque de cuánto tardan (`.mt-ttr-sub`), que va después porque refina las celdas de quién va mejor con la misma especificidad. La tabla de reparto y el ocre de mes a mes también los usa [ver-slas](../ver-slas/), que lleva su copia: la de la tabla, con su propia clase (`.mt-start`), para que no la pise el total de cada bloque de aquí. Antes, las hojas del compartido: la barra de tramos y la tabla de comparar. El resto de la pestaña usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores.

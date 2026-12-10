# ver-uso-de-la-ia (web)

La pestaña «Uso de la IA» de Métricas (¿Cuánto usamos la IA y cómo sale?), por las marcas de IA de cada incidencia. Sale en Servicio y en Técnicas; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **Cómo sale una incidencia:** con alguna marca de fallo (aunque también tenga revisión OK), con revisión humana OK, con IA pero sin revisión ni fallo, o sin IA.
- **De un lado:**
  - arriba, cuatro cajas: qué parte de lo recibido tiene IA, con el último mes completo, el anterior y el primer mes con IA; cómo sale, con su reparto en una barra y las resueltas por la IA; y las personas que la usan y los módulos donde se usa, con los tres que más;
  - mes a mes, por mes de apertura, cuánto se usa, cómo sale y lo resuelto con IA, en ocre lo que va claramente peor que el total con al menos 30 incidencias con IA;
  - según cómo sale, lo resuelto con cada marca;
  - y la ficha de los módulos con sus cifras de IA.
- **Comparando:** las cifras de cada lado (en verde quien va mejor, si los dos tienen al menos 10 incidencias en lo que cuenta esa cifra), mes a mes y en qué trabajo se usa (por prioridad, tipo de servicio y escalado). Con personas, además, módulo a módulo de la persona (sus 15 módulos con más incidencias) y según cómo sale; entre empresas, las personas que la usan. Lo de una empresa frente a una persona va por persona de su equipo.

## Cómo se invoca

`crearPestanaUsoDeLaIa(t)` devuelve la pestaña, que pinta su HTML con `(filas)`, las filas de lo que se mira. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos, la rejilla, lo resuelto y lo escalado, centrarse en una fila…), que crea la vista de Métricas. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.ia`.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `decimal`, `enPorcentaje`, `duracion` y `conRaya`), «claramente peor» y sus umbrales (`claramentePeor`, `MINIMO_DE_INCIDENCIAS` y `MINIMO_PARA_MEJOR`), las notas de las tablas (`NOTA_DE_PEOR` y `NOTA_DEL_MES`), las filas por mes (`filasPorMes`), la cabecera de un bloque (`cabeceraDeBloque`), la IA (`cifrasDeIa`, `tipoDeIa` y `SIN_IA`), el título de cada sección (`seccion`), las filas por prioridad y por mes (`filasPorPrioridad` y `mesesComoFilas`), lo de cada lado comparando (`volumenPorLado`, `nombresDeLosLados` y `notaPorPersona`) la tabla de comparar (`tablaDeComparar`), con su hoja, entre cuántos se reparte cada lado (`porCabeza`), lo que no tiene clave (`sinClave`), lo que se mira sin el filtro de unas dimensiones (`ensanchar`) y la parte de unas filas (`parte`).
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

Cómo sale una incidencia, sus marcas de IA y las cifras de IA de una lista están en el compartido de métricas, porque también los usan el Resumen, la comparación de periodos y el modelo. Qué parte de unas filas cumple algo (`parte`) está en el compartido de métricas, porque también la usan [ver-entrantes](../ver-entrantes/) y [ver-turnos](../ver-turnos/); el modelo ya no la tiene. Los meses con IA y los que más la usan eran solo de esta pestaña y salieron de `ia.js` con ella. Las filas de cada lado (`filasDeIa`, en `ayudantes-pares.js`) y la tabla de según cómo sale (`ayudantes-calidad.js`) salen de las herramientas comunes de Métricas, que ya no las tienen: [ver-slas](../ver-slas/) lleva su propia versión de las dos.

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`pruebas/ayudantes.js` y `pruebas/constantes.js`), que ejecutan las columnas de las tablas, las fichas y la parte de cada lado que les llegan, y comparan con lo esperado (`pruebas/constantes-salidas.js`): de un lado, comparando empresas, una persona frente a su equipo, dos personas, sin filas, sin marcas de IA, un mes peor y los límites (justo 10 incidencias en un lado, justo 30 con IA en un mes, una persona sin módulos y la IA desde el segundo mes). Todo lleva mutantes. El e2e abre la pestaña en Servicio con un CSV inventado con marcas de IA.

Las pruebas encuentran las cajas de arriba y la tabla mes a mes por su marca `data-marca` (`cajas-de-la-ia` e `ia-mes-a-mes`) y las vistas y las pestañas por su `data-face` y `data-tab`.

## Estilos

`ver-uso-de-la-ia.css`: los colores del reparto (`.mt-ia0`, `.mt-ia1` y `.mt-ia2`), las cajas de arriba con su barra, su uso y sus tres primeros (`.mt-iaboxes`, `.mt-iabox`, `.mt-iause` y `.mt-iarank`), la barra de cada uso (`.mt-bt`) y la barra del reparto en la tabla mes a mes. Antes, las hojas del compartido: la barra de tramos y la tabla de comparar. El resto de la pestaña usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores.

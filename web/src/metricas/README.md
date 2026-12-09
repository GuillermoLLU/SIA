# metricas (web)

La mitad web del dominio métricas: las Métricas del servicio y del equipo de soporte, calculadas en este ordenador desde las incidencias de Remedy. Su mitad del bridge está en [server/metricas](../../../server/metricas/), que es la dueña de los datos (el repositorio local de incidencias, sus tickets de Jira y la copia calculada). La web no guarda nada: lo pide al bridge.

De momento están migradas diecinueve features: seis ventanas y acciones, doce pestañas y la comparación de periodos; el resto de Métricas aún es `web/src/metrics/`, que las recibe de la composición.

| Feature | Entrada |
|---|---|
| [construir-sql](construir-sql/) | «Construir SQL…», en el menú de los tres puntos de Métricas |
| [cargar-csv](cargar-csv/) | «Cargar CSV…», en el menú de los tres puntos de Métricas |
| [borrar-historico](borrar-historico/) | «Eliminar histórico…», en el menú de los tres puntos de Métricas con datos |
| [actualizar-metricas](actualizar-metricas/) | «Actualizar y generar informe» de Métricas, y «Cargar datos» de la ventana de la primera carga |
| [primera-carga](primera-carga/) | «Cargar datos» de Métricas sin datos: la ventana con el periodo de la primera carga |
| [exportar-pdf](exportar-pdf/) | «Exportar PDF» de la barra de filtros de una vista: la vista previa del informe |
| [ver-modulos](ver-modulos/) | La pestaña «Módulos y focos», en Servicio, Técnicas y Equipo |
| [ver-pendiente-de-cliente](ver-pendiente-de-cliente/) | La pestaña «Pendiente de cliente», en Técnicas |
| [ver-tiempos](ver-tiempos/) | La pestaña «Análisis tiempos», en Técnicas |
| [ver-uso-de-la-ia](ver-uso-de-la-ia/) | La pestaña «Uso de la IA», en Servicio y Técnicas |
| [ver-resolucion](ver-resolucion/) | La pestaña «Resolución», en Servicio |
| [ver-slas](ver-slas/) | Los SLAs de la pestaña «SLA y calidad», en Servicio |
| [ver-resumen](ver-resumen/) | La pestaña «Resumen», en Servicio y Técnicas |
| [ver-backlog](ver-backlog/) | La pestaña «Backlog», en Servicio y Técnicas |
| [ver-entrantes](ver-entrantes/) | La pestaña «Entrantes», en Servicio y Técnicas |
| [ver-escalados](ver-escalados/) | La pestaña «Escalados», en Servicio y Técnicas |
| [ver-turnos](ver-turnos/) | La pestaña «Turnos», en Servicio y Equipo |
| [ver-rendimiento](ver-rendimiento/) | La pestaña «Rendimiento equipos», en Equipo y Técnicas |
| [comparar-periodos](comparar-periodos/) | El «+» de las fechas: el periodo frente a otro, arriba de la pestaña |

La composición (`web/src/main.js`, `montarMetricas`) crea cada feature con el cliente del bridge de la app y se la pasa a la vista de Métricas (`mountMetricsView`), que aún no está migrada y no importa ninguna de ellas. Lo que provocan en la vista lo enlaza la composición: cargar-csv, volver a leer y abrir los datos (`recargar()`); borrar-historico, dejarla sin datos (`vaciar()`); actualizar-metricas, el botón ocupado y libre otra vez (`ocupar()` y `soltar()`) y abrir los datos nuevos (`abrir(datos)`); primera-carga, cargar el periodo elegido con actualizar-metricas; y exportar-pdf, que no provoca nada en la vista, la recibe con el logo, el tema claro y el aviso. Las doce pestañas y la comparación de periodos se las pasa en `pestanas` (`modulos`, `cliente`, `tiempos`, `ia`, `resolucion`, `sla`, `resumen`, `backlog`, `entrada`, `escalados`, `turnos`, `rendimiento` y `periodos`), y la vista se las da a sus pestañas (`createTabs`) con las herramientas comunes de las pestañas (el modelo, los gráficos, la rejilla, las primitivas de dibujo de los ejes…), que las pintan con sus filas; la comparación, con los dos periodos, encima de la pestaña. Pendiente de cliente, Análisis tiempos, Backlog y Escalados dejan además su sábana en lo que exporta la vista. A actualizar-metricas la prepara una sola vez, para que no se repita mientras está en curso.

El marco de las ventanas, que usan construir-sql, cargar-csv, borrar-historico, primera-carga y exportar-pdf, la capa de avance, que usan cargar-csv, borrar-historico y actualizar-metricas, y el núcleo de Métricas que ya ha subido (de momento, los formatos con tres consumidores, los minutos de un día y los milisegundos de un minuto, el periodo en palabras, la sábana de incidencias, «claramente peor» y sus umbrales, lo de cada lado por persona y comparando, los nombres de las empresas, las notas de las tablas, las filas por prioridad, por tarjeta y por mes y lo que más tiene, la tabla de comparar y la mezcla comparada con sus hojas, la fila de selectores de una tarjeta, la barra de tramos, la corona sin incidencias, lo que no tiene clave, lo que se mira ensanchado, la parte de unas filas, la tabla, la cabecera de un bloque, el tono de una celda, la duración con signo, el MTTR, las marcas y las cifras de IA, el rango en palabras, el selector de SISU y SGA, la marca de reabierta, los días de una antigua y el título de una sección), están en su [compartido](compartido/). `web/src/metrics`, aún sin migrar, cuenta como parte del dominio e importa de ahí ese núcleo, que así existe una sola vez.

## Datos

No es dueño de ningún dato: lee del bridge lo que calcula [server/metricas](../../../server/metricas/).

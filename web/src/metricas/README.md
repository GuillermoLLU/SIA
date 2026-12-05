# metricas (web)

La mitad web del dominio métricas: las Métricas del servicio y del equipo de soporte, calculadas en este ordenador desde las incidencias de Remedy. Su mitad del bridge está en [server/metricas](../../../server/metricas/), que es la dueña de los datos (el repositorio local de incidencias, sus tickets de Jira y la copia calculada). La web no guarda nada: lo pide al bridge.

De momento están migradas doce features: seis ventanas y acciones y seis pestañas, que se migran de tres en tres; el resto de Métricas aún es `web/src/metrics/`, que las recibe de la composición.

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

La composición (`web/src/main.js`, `montarMetricas`) crea cada feature con el cliente del bridge de la app y se la pasa a la vista de Métricas (`mountMetricsView`), que aún no está migrada y no importa ninguna de ellas. Lo que provocan en la vista lo enlaza la composición: cargar-csv, volver a leer y abrir los datos (`recargar()`); borrar-historico, dejarla sin datos (`vaciar()`); actualizar-metricas, el botón ocupado y libre otra vez (`ocupar()` y `soltar()`) y abrir los datos nuevos (`abrir(datos)`); primera-carga, cargar el periodo elegido con actualizar-metricas; y exportar-pdf, que no provoca nada en la vista, la recibe con el logo, el tema claro y el aviso. Las seis pestañas se las pasa en `pestanas` (`modulos`, `cliente`, `tiempos`, `ia`, `resolucion` y `sla`), y la vista se las da a sus pestañas (`createTabs`) con las herramientas comunes de las pestañas (el modelo, los gráficos, la rejilla…), que las pintan con sus filas; Pendiente de cliente y Análisis tiempos dejan además su sábana en lo que exporta la vista. A actualizar-metricas la prepara una sola vez, para que no se repita mientras está en curso.

El marco de las ventanas, que usan construir-sql, cargar-csv, borrar-historico, primera-carga y exportar-pdf, la capa de avance, que usan cargar-csv, borrar-historico y actualizar-metricas, y el núcleo de Métricas que ya ha subido (de momento, los formatos con tres consumidores, los minutos de un día y los milisegundos de un minuto, el periodo en palabras, la sábana de incidencias, «claramente peor» y sus umbrales, lo de cada lado por persona, las notas de las tablas, las filas por mes, la cabecera de un bloque y el tono de una celda), están en su [compartido](compartido/). `web/src/metrics`, aún sin migrar, cuenta como parte del dominio e importa de ahí ese núcleo, que así existe una sola vez.

## Datos

No es dueño de ningún dato: lee del bridge lo que calcula [server/metricas](../../../server/metricas/).

# metricas (web)

La mitad web del dominio métricas: las Métricas del servicio y del equipo de soporte, calculadas en este ordenador desde las incidencias de Remedy. Su mitad del bridge está en [server/metricas](../../../server/metricas/), que es la dueña de los datos (el repositorio local de incidencias, sus tickets de Jira y la copia calculada). La web no guarda nada: lo pide al bridge.

De momento están migradas cinco features; el resto de Métricas aún es `web/src/metrics/`, que las recibe de la composición.

| Feature | Entrada |
|---|---|
| [construir-sql](construir-sql/) | «Construir SQL…», en el menú de los tres puntos de Métricas |
| [cargar-csv](cargar-csv/) | «Cargar CSV…», en el menú de los tres puntos de Métricas |
| [borrar-historico](borrar-historico/) | «Eliminar histórico…», en el menú de los tres puntos de Métricas con datos |
| [actualizar-metricas](actualizar-metricas/) | «Actualizar y generar informe» de Métricas, y «Cargar datos» de la ventana de la primera carga |
| [primera-carga](primera-carga/) | «Cargar datos» de Métricas sin datos: la ventana con el periodo de la primera carga |

La composición (`web/src/main.js`, `montarMetricas`) crea cada feature con el cliente del bridge de la app y se la pasa a la vista de Métricas (`mountMetricsView`), que aún no está migrada y no importa de aquí. Lo que provocan en la vista lo enlaza la composición: cargar-csv, volver a leer y abrir los datos (`recargar()`); borrar-historico, dejarla sin datos (`vaciar()`); actualizar-metricas, el botón ocupado y libre otra vez (`ocupar()` y `soltar()`) y abrir los datos nuevos (`abrir(datos)`); y primera-carga, cargar el periodo elegido con actualizar-metricas. A actualizar-metricas la prepara una sola vez, para que no se repita mientras está en curso.

El marco de las ventanas, que usan construir-sql, cargar-csv, borrar-historico y primera-carga, y la capa de avance, que usan cargar-csv, borrar-historico y actualizar-metricas, están en su [compartido](compartido/).

## Datos

No es dueño de ningún dato: lee del bridge lo que calcula [server/metricas](../../../server/metricas/).

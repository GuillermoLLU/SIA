# metricas (web)

La mitad web del dominio métricas: las Métricas del servicio y del equipo de soporte, calculadas en este ordenador desde las incidencias de Remedy. Su mitad del bridge está en [server/metricas](../../../server/metricas/), que es la dueña de los datos (el repositorio local de incidencias, sus tickets de Jira y la copia calculada). La web no guarda nada: lo pide al bridge.

De momento solo está migrada una feature; el resto de Métricas aún es `web/src/metrics/`, que la recibe de la composición.

| Feature | Entrada |
|---|---|
| [construir-sql](construir-sql/) | «Construir SQL…», en el menú de los tres puntos de Métricas |

La composición (`web/src/main.js`) crea cada feature con el cliente del bridge de la app y se la pasa a la vista de Métricas (`mountMetricsView`), que aún no está migrada y no importa de aquí.

## Datos

No es dueño de ningún dato: lee del bridge lo que calcula [server/metricas](../../../server/metricas/).

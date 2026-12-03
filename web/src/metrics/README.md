# metrics (web)

La mitad de la web de Métricas: la vista con sus caras (Servicio, Equipo y Técnicas), sus pestañas (`tabs/`), los filtros de periodo, el PDF y la descarga de incidencias. Pinta el informe que calcula el bridge (`server/metrics`). Aún no está migrada a dominios: cuenta como una feature suelta.

## Actualizar y cancelar

- `metrics-api.js` habla con `/api/metrics`: el informe, actualizarlo desde Snowflake, su avance, cancelar, cargar un CSV, borrar el histórico y el SQL de un periodo.
- Mientras se actualiza, `progress-cover.js` pinta la capa de avance encima de la vista y `progress.js` calcula sus cifras. Las fases son preparar el conector, conectar, descargar, recalcular y traer los tickets de Jira.
- Al abrir la vista, si en el bridge sigue una tarea (por ejemplo, tras recargar la página a mitad de una actualización), `reattach.js` dice con qué fases seguirla y la capa de avance vuelve, con «Cancelar»; al acabar se abren los datos.
- `cancellable.js` decide en qué fases se ofrece «Cancelar»: en todas las de una actualización, también al recalcular y al traer los tickets de Jira. Al recalcular tras cargar un CSV y al borrar el histórico no se ofrece.

## De qué depende

- Del compartido global de la web, `web/src/ui`: `html.js` (escapar y plegar texto), `dom.js`, `dialog.js` (cerrar con Escape) y `net-warning.js` con `net-warning-view.js` (el aviso de la red del cliente).
- De `web/src/theme` (`apply.js` y `themes.js`), para imprimir el PDF en tema claro, y de `web/src/logo.png`.
- Del bridge, por `/api/metrics`.

## Datos

No guarda nada en el navegador: todo lo lee del bridge, que guarda el repositorio local de incidencias.

## Pruebas

- Los unitarios que ya había van junto al código (`*.test.js`). Los nuevos van en `pruebas/`, con sus mutantes en `pruebas/mutantes.js`.
- `pruebas/fase-jira.e2e.js` y `pruebas/recargar.e2e.js` lanzan la orden `revision` del `package.json` de la raíz como un proceso aparte, en un puerto libre: SIA entero por un solo puerto, con Snowflake y un Jira lento simulados. Leen de su salida la dirección y la cuenta, y la cierran por su canal IPC, con lo que borra lo temporal. Lo recorren en el Chrome del sistema, sin ventana y sin proxy, con playwright-core. No importan nada del bridge.
  - `fase-jira.e2e.js`: «Cancelar» se ofrece al conectar y en la fase de Jira; al cancelar en Jira, el informe se abre con los tickets que había. Después, el botón es «Actualizar métricas».
  - `recargar.e2e.js`: recarga la página a mitad de la primera carga y comprueba que vuelve el avance con «Cancelar» y que, al acabar, se abren los datos.

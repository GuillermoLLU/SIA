# metricas (bridge)

La mitad del bridge del dominio métricas: las Métricas del servicio y del equipo de soporte, calculadas en este ordenador desde las incidencias de Remedy. Cada actualización pide a Snowflake (con `snowflake-sdk` y el SSO de cada persona) solo lo nuevo o cambiado desde la última, o se carga a mano un CSV de la misma consulta; lo guarda en un repositorio SQLite local (`<workspace>/metrics/incidencias.sqlite`, con `node:sqlite`) y de él calcula el informe por columnas, que guarda en una copia (`<workspace>/metrics/datos-f<formato>.json`) para abrir la vista al instante. Antes de calcular, pide a Jira los tickets de las escaladas que faltan o seguían abiertos, para los tiempos de escalado. Nada de esto sale del ordenador ni va a la base. La mitad web está en [web/src/metricas](../../web/src/metricas/), de momento con Construir SQL, Cargar CSV, Eliminar histórico, Actualizar, la ventana de la primera carga y Exportar PDF; el resto aún es `web/src/metrics/`.

| Feature | Entrada |
|---|---|
| [ver-metricas](ver-metricas/) | `GET /api/metrics` |
| [comprobar-snowflake](comprobar-snowflake/) | `GET /api/metrics/ready` |
| [ver-avance](ver-avance/) | `GET /api/metrics/progress` |
| [actualizar-metricas](actualizar-metricas/) | `POST /api/metrics/update` |
| [cargar-csv](cargar-csv/) | `POST /api/metrics/csv?name=` |
| [cancelar-carga](cancelar-carga/) | `POST /api/metrics/cancel` |
| [borrar-historico](borrar-historico/) | `POST /api/metrics/clear` |
| [construir-sql](construir-sql/) | `GET /api/metrics/sql?from=&to=` |

Todas exigen la vista Métricas (el router). `server/index.js` las enlaza por método y segmento (`GET ready`, `POST update`…); lo que no es de ninguna, o lleva más segmentos, da 404 `{ error: 'no encontrado' }`. La composición crea, con la carpeta `metrics` del workspace, el repositorio local, la carga en curso y la copia, y se los da a las features que los usan; a actualizar-metricas le da además los clientes de Snowflake (con el conector, que carga al arrancar, la configuración personal de Snowflake, los certificados y la VPN) y de Jira (con la configuración personal de Jira), y a comprobar-snowflake, si se está en la VPN del cliente (`sia-instance.json` → `vpn.probeHost`, con `shared/vpn.js`).

## Datos

Es dueño del repositorio local de incidencias, de sus tickets de Jira y de la copia calculada, todo en este ordenador. Lee la configuración personal de Snowflake y de Jira (`~/.sia/config.json`), que es de `config`.

El repositorio guarda una fila por incidencia con todas las columnas de la consulta y `LASTUPDATE_BBDD` (cuándo la tocó SIA), y abre aparte sus cambios de auditoría (`audit_events`) y sus notas (`worklog_entries`) para consultarlos por fecha, y los tickets de Jira (`jira_tickets`: fechas en hora de Madrid, estado, cuántas veces y de qué equipo a cuál cambiaron, su equipo, y las claves que Jira no conoce, que no se vuelven a pedir).

Solo se guardan las del grupo AYS SOPORTE: una que sale del grupo se quita. Lo que llega pasa por la misma regla, venga de Snowflake o de un CSV: lo más reciente por `LASTMODIFIEDDATE` gana, a la misma fecha manda el contenido, y lo más antiguo no pisa lo guardado. Cada carga es una transacción: o entra entera o no entra nada.

## Compartido

Lo que usan tres o más features del dominio:

- `carga.js`: `crearCarga()`, la carga en curso, una cada vez: `ocupar(mensaje)` (409 con el mensaje de quien la pide si ya hay una), `avanzar(avance)` y `avance()` (por dónde va: `{ phase, done, total, unit }`), `permitirCancelar()` (su señal), `impedirCancelar()` (lo guardado ya no se deshace), `cancelar()` y `soltar()`. La usan actualizar-metricas, cargar-csv, borrar-historico, cancelar-carga y ver-avance.
- `copia.js`: `crearCopia({ repositorio, carpeta, fs, ahora, registrar })`, el informe calculado y su copia: `leer()` (la guardada de este formato, o la de antes, `datos.json`, si lo es; si no, la recalcula del repositorio y la guarda, y si no se puede guardar, sigue con ella y lo apunta), `publicar(nombre, alContar, sincronizar)` (calcula, cediendo el turno cada 2000 incidencias, y guarda con un temporal y un renombrado), `quitar()` (todas las copias, de todos los formatos) y `metaDeJira(mensaje)`. Sin incidencias del grupo no hay datos (`null`). Una copia por formato: dos versiones de SIA sobre el mismo repositorio no se pisan. La usan ver-metricas, actualizar-metricas, cargar-csv y borrar-historico.
- `repositorio.js`: `crearRepositorio({ DatabaseSync, fichero, fs, ahora })`, el repositorio local: `empezar()` (la transacción: `guardar(fila)` comprueba en la primera que son los datos de la consulta, 400 si no, y guarda o quita por el grupo; `leidas`, `quitadas`, `confirmar()` con las cuentas y `deshacer()`), `incidencias()`, `cuantas()`, `cuantasDelInforme(grupo)`, `primerAno(grupo)`, `extremos()`, `ticketsDeJira()`, `guardarJira({ found, missing })` (pedido otra vez sin historial, se queda lo que ya se sabía de sus cambios de equipo), `ultimaDeJira()`, `borrarTodo(alBorrar)` (por lotes, con su avance, y luego sus tickets y el WAL) y `cerrar()`. Con WAL y más caché. Abre una base de antes de contar los cambios de equipo añadiendo esas columnas. Lo crea la composición y lo usan actualizar-metricas, cargar-csv y borrar-historico, y la copia.
- El cálculo del informe, que usa la copia: `informe.js` (`crearInforme({ start })`: `add(fila)` dice si entra, del grupo, con fecha de apertura y sin avisos automáticos; `jiraKeys()` y `build({ file, generated, tickets, jira })`, los datos por columnas que lee la web, con los textos en diccionarios), `issue-de-remedy.js` (`readIssue`, lo que se mide de cada fila: fechas en minutos desde el 1 de enero del primer año, estados, primera atención, ámbito, operación, ticket de tercero, marcas, notas públicas…), `escalado.js` (THesc, Tesc, Tcr, Tesc-r y las marcas de escalado con sus tickets de Jira; un ticket descartado o cancelado lo dice `descartado`, de `shared/jira.js`, que comparte con el vigía de los escalados de Issues), `temas.js` (problema y temas del título), `problemas.js` (el problema común), `empresas.js` (empresa y usuario de cada persona), `sesiones.js` (sesiones y turnos de actividad), `motivo-de-pendiente.js` (motivo de nuestra última nota pública), `horario-sisu.js` (minutos dentro del horario de SISU) y `texto.js` (sin tildes, para buscar y para agrupar).
- `constantes.js`: el grupo (`AYS SOPORTE`), el formato de los datos (una copia de otro formato se recalcula), el proyecto Jira con muchos equipos (`ITSMECOM`) y las columnas que tiene que traer la consulta. `error-de-datos.js`: el error con estado 400 de unos datos que no valen.

Cada pieza lleva sus ayudantes (`ayudantes-*.js`) y sus constantes (`constantes-*.js`).

En `pruebas/` están sus propias pruebas, con sus mutantes, y lo que comparten las de las features:

- `ayudantes.js`: un sistema de ficheros y un repositorio falsos para la copia (`fsFalso`, `repositorioFalso`), una fila de la consulta (`filaDeRemedy`), el repositorio, la copia y la carga de verdad en una carpeta temporal (`abrirMetricas`), y servir una ruta (`servirRuta`); y `constantes.js`, una incidencia del grupo (`INCIDENCIA`).
- Solo para sus propias pruebas: `ayudantes-calculo.js` y `constantes-calculo.js` (las del cálculo del informe), `ayudantes-repositorio.js` y `ayudantes-copia.js`.
- `ayudantes-e2e.js`: `abrirConMetricas(t, { usuario, filas, vpn, snowflake })`, el bridge de verdad (con `abrirBridge`, del compartido global) con esa configuración de Snowflake y, cargado con `--import` (`snowflake-falso.js`), un conector de Snowflake falso que devuelve esas filas (`conector-falso.js`) y un DNS que dice si se está en la VPN (`dns-falso.js`), con sus constantes y los usuarios de prueba en `constantes-e2e.js`. Nada llega a Snowflake, a Jira ni a la red.

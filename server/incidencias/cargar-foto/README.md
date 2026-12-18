# cargar-foto (bridge)

`POST /api/issues/csv?name=<fichero>`, con el CSV de la consulta de Remedy tal cual en el cuerpo: lo lee por trozos y guarda la foto de las issues en `<workspace>/issues/foto.json` de este ordenador; el CSV no se copia ni sale de aquí. Hasta leer de Remedy, la foto sale de ese CSV, que carga a mano el equipo desde la vista Issues.

De cada fila (`ayudantes-issue.js`) saca la issue: el código del centro y el título del resumen (sin la criticidad escrita a mano), si viene de SISU o está priorizada por negocio (las etiquetas `SISUINC` y `PRIO`), las fechas al minuto, la categoría por niveles y el módulo (la categorización de nivel 3, `module`), las hijas de Remedy (`related`, de `CHILDREQUEST`), el tipo de ticket (`SERVICETYPE`, en `service`) y su categorización de producto (`PRODUCTCATEGORIZATIONTIER1` a `3` y `PRODUCTNAME`, en `product`: almacén, SGA físico, sistema y producto), los cambios de estado de la auditoría y las notas de trabajo, por orden y las 120 últimas, con las del método (`[ETIQUETA] …`) hasta 20.000 caracteres y las automáticas hasta 1000.

El tipo, la categorización de producto y las notas de trabajo (`WORKLOG_DETAIL`) no son obligatorios: un CSV sin esas columnas, como la extracción de Power BI de las abiertas, se carga igual. Sin el tipo, el ticket cuenta como incidencia; sin la categorización de producto, queda vacía; sin las notas de trabajo, la issue no trae notas de Remedy (`worklog` no está), Seguimiento avisa de que faltan y para el método solo cuentan las notas del equipo en SIA.

Cuentan las del grupo AYS SOPORTE abiertas (Asignada, En curso, Pendiente) y las resueltas o cerradas en la semana anterior a la foto; las resueltas de hace más de un mes ni se guardan en memoria. La hora de la foto es la del dato más reciente del fichero. La foto se escribe en un fichero aparte y se cambia de golpe, así que quien la lee no ve una a medias.

Si el CSV no vale, lo sigue leyendo hasta el final sin procesarlo, para que quien lo envía reciba la respuesta y no un corte, y no guarda nada. Mientras se carga uno, otro se rechaza.

| Respuesta | Cuándo |
|---|---|
| 200 `{ meta: { file, taken, issues } }` | Guardada: el nombre del fichero, la hora de la foto y cuántas issues tiene |
| 400 «Elige un fichero .csv.» | El nombre no acaba en `.csv`, lleva rutas o pasa de 200 caracteres |
| 400 «Ese CSV no es el de la consulta de incidencias: le falta …» | Le faltan columnas de la consulta, que se dicen |
| 400 «Ese CSV no tiene incidencias del grupo AYS SOPORTE.» | No hay ninguna del grupo |
| 409 «Ya se está cargando un CSV: espera a que termine.» | Hay otra carga en marcha |
| 500 «Error interno.» | No se puede escribir la foto (el motivo, solo en el registro del bridge) |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaCargarFoto(fichero)`, desde `server/index.js`, con el fichero de la foto, que le pasa `POST /api/issues/csv`.

## De qué depende

- El disco: la carpeta de la foto.
- Compartido global: `shared/http.js` (`json` y `failed`), `shared/csv.js` (`csvReader` e `isCsvName`), `shared/remedy-entries.js` (`entries`, que trocea las notas de trabajo, como en Métricas) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`carpetaTemporal`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

# cargar-csv (bridge)

`POST /api/metrics/csv?name=<fichero>`, con el CSV de la consulta de Remedy (la de [construir-sql](../construir-sql/)) tal cual en el cuerpo: lo lee por trozos, guarda sus incidencias en el repositorio local con las mismas reglas que la actualización (es una foto: no pisa lo guardado más reciente) y calcula el informe con ese nombre, `{ meta, counts }`. El avance va en bytes de lo que mide el fichero. Se puede cancelar mientras lee: deja de leer en cuanto se cancela y, aunque la cancelación llegue mientras espera el último trozo, no entra nada; una a la vez. Su mitad web, la ventana que lo elige y la capa con su avance, es [cargar-csv](../../../web/src/metricas/cargar-csv/).

| Respuesta | Cuándo |
|---|---|
| 200 `{ meta, counts }` | Cargado |
| 400 «Elige un fichero .csv.» | El nombre no acaba en `.csv`, lleva rutas, falta o pasa de 200 caracteres (`isCsvName`) |
| 400 «La consulta de incidencias no trae …» | Le faltan columnas de la consulta, que se dicen |
| 400 «Ese CSV no tiene filas.» | Solo la cabecera, o vacío |
| 400 «No hay incidencias del grupo AYS SOPORTE en los datos cargados.» | Ni en el CSV ni guardadas hay ninguna del grupo |
| 409 | Ya hay una carga en marcha, o se ha cancelado |
| 401 / 403 / 423 | Sin sesión, sin la vista Métricas o con el candado echado (router) |

Si no entra, lo apunta en el registro con el nombre del fichero y el motivo, y no deja nada a medias.

## Cómo se invoca

`rutaCargarCsv({ carga, copia, repositorio, registrar })`, desde `server/index.js`, con las piezas del compartido.

## De qué depende

- Compartido de métricas: la carga en curso, la copia, el repositorio local, el grupo y el error de datos.
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/csv.js` (`csvReader` e `isCsvName`).
- El aviso de cancelado es copia del de [actualizar-metricas](../actualizar-metricas/).
- Solo en las pruebas: `pruebas/ayudantes.js` (`subir`, `trozosDe`, el CSV de unas filas, `csvDe`, con las columnas de la consulta del compartido, `COLUMNAS_OBLIGATORIAS`, `abrirMirandoElAvance`, que apunta el avance cada vez que se pregunta la hora, para ver el del cálculo, y los trozos que cancelan al acabar o cuentan cuántos se piden, `trozosQueCancelanAlAcabar` y `trozosQueCuentan`); de métricas, `abrirMetricas`, el reloj de las pruebas (`AHORA`), `INCIDENCIA`, `servirRuta` y el arnés de e2e (`abrirConMetricas`); del global, `E2E`.

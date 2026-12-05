# construir-sql (bridge)

`GET /api/metrics/sql?from=AAAA-MM-DD&to=AAAA-MM-DD`: la consulta de Remedy de las incidencias del grupo abiertas en ese periodo (los dos días incluidos), `{ sql }`, para copiarla a Snowflake y cargar su CSV. Solo es texto: SIA no la ejecuta. Las fechas van escritas en el texto, así que se validan antes. Su mitad web, la ventana que la pide y la enseña, es [construir-sql](../../../web/src/metricas/construir-sql/).

| Respuesta | Cuándo |
|---|---|
| 200 `{ sql }` | El periodo vale |
| 400 «Periodo no válido: desde y hasta, con fecha AAAA-MM-DD, y desde no posterior a hasta.» | Falta una fecha, no existe, va en otro formato o están al revés |
| 401 / 403 / 423 | Sin sesión, sin la vista Métricas o con el candado echado (router) |

## Cómo se invoca

`rutaConstruirSql`, desde `server/index.js`, tal cual.

## De qué depende

- Compartido de métricas: el grupo (`constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- La plantilla de la consulta (`plantilla.js`: las incidencias y, de las del grupo, sus notas, sus hijas, su auditoría y su enlace a Remedy), el formato de las fechas y la validación del periodo son copia de los de [actualizar-metricas](../actualizar-metricas/), que ejecuta la misma consulta: si cambia una, cambia la otra, porque el CSV que se carga tiene que traer lo mismo que la actualización.
- Solo en las pruebas: la respuesta de un periodo que no vale y la consulta entera que se espera para un mes (`pruebas/constantes.js`); de métricas, `servirRuta` y el arnés de e2e (`abrirConMetricas`); del global, `pedir`, `E2E`.

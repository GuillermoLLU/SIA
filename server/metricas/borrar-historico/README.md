# borrar-historico (bridge)

`POST /api/metrics/clear`: borra todo lo guardado en este ordenador, el repositorio local con sus tickets de Jira y todas las copias calculadas, `{ cleared: true }`; las métricas vuelven a no tener datos. Snowflake no se toca. Borra por lotes, con su avance (`{ phase: 'clear', done, total }`). Su mitad web, la ventana que lo confirma y la capa con su avance, es [borrar-historico](../../../web/src/metricas/borrar-historico/).

| Respuesta | Cuándo |
|---|---|
| 200 `{ cleared: true }` | Borrado |
| 409 «Hay una carga en marcha: espera a que termine.» | Hay una actualización, una carga de CSV u otro borrado en marcha |
| 401 / 403 / 423 | Sin sesión, sin la vista Métricas o con el candado echado (router) |

## Cómo se invoca

`rutaBorrarHistorico({ carga, copia, repositorio })`, desde `server/index.js`, con las piezas del compartido.

## De qué depende

- Compartido de métricas: la carga en curso, la copia y el repositorio local.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Solo en las pruebas: un repositorio con una incidencia, su copia y un ticket de Jira (`pruebas/ayudantes.js`, `conUna`); de métricas, `abrirMetricas`, `servirRuta`, `INCIDENCIA`, `NOMBRE_DE_LA_COPIA` y el arnés de e2e (`abrirConMetricas`); del global, `pedir`, `E2E`.

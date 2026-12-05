# ver-metricas (bridge)

`GET /api/metrics`: las métricas de este ordenador, `{ data }`, con lo que la web pinta todas sus vistas. `data` es la copia calculada del informe o, si no hay, la recalcula del repositorio local; sin incidencias del grupo, `null`.

| Respuesta | Cuándo |
|---|---|
| 200 `{ data }` | Siempre que se pueda leer o calcular |
| 500 «Error interno.» | Falla el repositorio (el motivo, solo en el registro del bridge) |
| 401 / 403 / 423 | Sin sesión, sin la vista Métricas o con el candado echado (router) |

## Cómo se invoca

`rutaVerMetricas(copia)`, desde `server/index.js`, con la copia del compartido.

## De qué depende

- Compartido de métricas: la copia (`copia.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Solo en las pruebas: quien no tiene la vista Métricas (`pruebas/constantes.js`, `SIN_METRICAS`, a partir del usuario de prueba `ELENA`); de métricas, `abrirMetricas`, el repositorio y la copia de verdad (`crearRepositorio`, `crearCopia`), `servirRuta`, `INCIDENCIA` y el arnés de e2e (`abrirConMetricas`); del global, `pedir`, `E2E`. Su e2e también comprueba el 404 de lo que no es una ruta de Métricas y el 403 sin la vista.

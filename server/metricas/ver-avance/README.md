# ver-avance (bridge)

`GET /api/metrics/progress`: por dónde va la carga en curso, `{ progress }`, para la barra de avance de la web; sin ninguna, `null`. El avance es `{ phase, done, total }` y, al leer un CSV, `unit: 'bytes'`: preparar el conector, conectar, descargar (cuántas de cuántas), Jira y calcular; o borrar.

## Cómo se invoca

`rutaVerAvance(carga)`, desde `server/index.js`, con la carga en curso del compartido.

## De qué depende

- Compartido de métricas: la carga en curso (`carga.js`).
- Compartido global: `shared/http.js` (`json`).
- Solo en las pruebas: de métricas, la carga en curso (`crearCarga`), `servirRuta` y el arnés de e2e (`abrirConMetricas`); del global, `pedir`, `E2E`.

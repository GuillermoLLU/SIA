# cancelar-carga (bridge)

`POST /api/metrics/cancel`: cancela la actualización desde Snowflake o la lectura de un CSV mientras no haya entrado nada, `{ cancelled }`. Con algo cancelable en marcha, `true`: la carga se corta, no entra nada y responde 409 «Cancelado: no ha entrado nada nuevo.». Sin nada, o con lo descargado ya guardado (solo falta calcular), `false`.

## Cómo se invoca

`rutaCancelarCarga(carga)`, desde `server/index.js`, con la carga en curso del compartido.

## De qué depende

- Compartido de métricas: la carga en curso (`carga.js`).
- Compartido global: `shared/http.js` (`json`).
- Solo en las pruebas: de métricas, la carga en curso (`crearCarga`), `servirRuta` y el arnés de e2e (`abrirConMetricas`); del global, `pedir`, `E2E`.

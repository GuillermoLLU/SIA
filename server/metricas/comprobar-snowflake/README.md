# comprobar-snowflake (bridge)

`GET /api/metrics/ready`: si se puede actualizar desde Snowflake, antes de enseñar el avance. Snowflake solo responde dentro de la VPN del cliente: fuera, lo dice sin cargar el conector ni abrir el navegador.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Dentro de la VPN (o sin `vpn.probeHost` en `sia-instance.json`) |
| 503 `{ error, code: 'vpn' }` | Fuera de la VPN: la web lo explica con el aviso de red del cliente |
| 401 / 403 / 423 | Sin sesión, sin la vista Métricas o con el candado echado (router) |

## Cómo se invoca

`rutaComprobarSnowflake(enLaVpn)`, desde `server/index.js`, con la comprobación de la VPN que monta la composición (la misma que usa actualizar-metricas).

## De qué depende

- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/client-network.js` (`clientNetworkError`).
- El aviso de fuera de la VPN es copia del de [actualizar-metricas](../actualizar-metricas/) (`constantes-snowflake.js`): si cambia uno, cambia el otro.
- Solo en las pruebas: de métricas, `servirRuta` y el arnés de e2e (`abrirConMetricas`, con el DNS falso dentro y fuera de la VPN); del global, `pedir`, `E2E`.

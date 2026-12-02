# cambiar-pin (bridge)

`PUT /api/lock/key { key, current }`: pone o cambia el PIN, que queda sin echar. Pide sesión. Si ya hay PIN, `current` tiene que ser el actual, y sus fallos cuentan para el freno.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, hasKey: true, len: 4 }` | Guardado |
| 400 | El nuevo no son 4 cifras, o lo enviado no es JSON |
| 401 | Sin sesión |
| 403 | El actual no es el correcto |
| 404 | Otro método |
| 423 | El candado está echado |
| 429 `{ wait }` | Frenado tras cinco fallos |
| 503 | No se puede comprobar la sesión |

## Cómo se invoca

`rutaCambiarPin(candado, quienLlama)`, desde `server/index.js`.

## De qué depende

- Compartido de acceso: el candado.
- La sesión de quien llama: `quienLlama(req)`, que la composición enlaza con el inicio de sesión.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseCaida`, `candadoConPin`, `conSesion`, `configFalsa` y `sinSesion`) y `compartido/pruebas/constantes.js` (`NO_PINES`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`) en las unitarias, y `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`) en el e2e.

# bloquear (bridge)

`POST /api/lock/on`: echa el candado. Pide sesión. Si aún no hay PIN, el cuerpo trae `{ key }` con el elegido y se guarda antes de echarlo; si ya hay, no se mira el cuerpo.

| Respuesta | Cuándo |
|---|---|
| 200 `{ locked: true }` | Echado |
| 400 | Sin PIN, lo elegido no son 4 cifras; o lo enviado no es JSON |
| 401 | Sin sesión |
| 404 | Otro método |
| 409 | Sin PIN y sin elegirlo |
| 503 | No se puede comprobar la sesión |

## Cómo se invoca

`rutaBloquear(candado, quienLlama)`, desde `server/index.js`.

## De qué depende

- Compartido de acceso: el candado.
- La sesión de quien llama: `quienLlama(req)`, que la composición enlaza con el inicio de sesión.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseCaida`, `candadoConPin`, `conSesion`, `configFalsa` y `sinSesion`) y `compartido/pruebas/constantes.js` (`NO_PINES`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`) en las unitarias, y `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`) en el e2e.

# desbloquear (bridge)

`POST /api/lock/off { key }`: quita el candado con el PIN. No pide sesión: la puerta sale antes de iniciarla y el PIN es la prueba. Sin candado echado, responde que no lo está sin mirar el cuerpo.

| Respuesta | Cuándo |
|---|---|
| 200 `{ locked: false }` | Quitado, o no estaba echado |
| 400 | Lo enviado no es JSON |
| 403 | PIN incorrecto o que no son 4 cifras |
| 404 | Otro método |
| 429 `{ wait }` | Frenado tras cinco fallos |

## Cómo se invoca

`rutaDesbloquear(candado)`, desde `server/index.js`.

## De qué depende

- Compartido de acceso: el candado.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`candadoConPin`) y `compartido/pruebas/constantes.js` (`NO_PINES`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`) en las unitarias, y `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`) en el e2e.

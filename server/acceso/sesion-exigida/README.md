# sesion-exigida (bridge)

La sesión que exige la API. `server/router.js` la aplica a toda ruta que no sea el ping, las de sesión (`/api/auth`) ni las del candado (`/api/lock`), antes de mirar la vista que exige cada ruta.

| Resultado | Cuándo |
|---|---|
| Sigue sin sesión | `GET /api/uploads/…` (un `<img>` no lleva cabeceras) y `/api/version` |
| 401 `{ error: 'Inicia sesión.', auth: true }` | Sin cabecera `X-SIA-Auth` o con un token que no es una sesión viva |
| 401 `{ error: 'Elige tu contraseña para seguir.', auth: true }` | La contraseña la puso un admin y aún no se ha elegido otra |
| 503 `{ error }` | La base de la instancia no responde y no hay nada conocido de esa sesión |
| Sigue con quién llama | Sesión válida: `{ user, accessToken, token }` |

Con `auth: true`, la web vuelve a la pantalla de entrada. Un fallo propio al comprobar la sesión, sin estado, no se disfraza de base caída: sube al router.

## Cómo se invoca

`sesionExigida(autenticacion, req, partes)` → `{ who }` o `{ respuesta: { status, body } }`, desde `server/router.js`, con la ruta partida por `/` (`partes[0]` es `api`). Con `respuesta`, el router la manda tal cual.

## De qué depende

- Compartido de acceso: las sesiones (`autenticacion.context`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`autenticacionCon`) y `compartido/pruebas/constantes.js` (`ADMIN` y `CLAVE`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

## Pruebas

- `pruebas/sesion-exigida.test.js`: las rutas que no piden sesión, sin token, con un token que no vale, con sesión, con la contraseña por elegir, con la base caída y con un fallo propio.
- `pruebas/sesion-exigida.e2e.js`: por la API real, con el arnés de e2e del bridge del compartido de acceso.

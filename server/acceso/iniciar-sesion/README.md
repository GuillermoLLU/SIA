# iniciar-sesion (bridge)

Las tres rutas de la pantalla de entrada: la sesión guardada, entrar y comprobar el equipo.

`GET /api/auth/me`: el usuario de la sesión que trae `X-SIA-Auth`, preguntado a la base en ese momento.

| Respuesta | Cuándo |
|---|---|
| 200 `{ user }` | La sesión vale |
| 401 | Sin sesión o ya no vale |
| 404 | Otro método |
| 503 | La base no responde y el JWT ya caducó |

`POST /api/auth/login { email, password, remember }`: entra con la cuenta de la base de la instancia y da un token propio. Valida en la entrada: email y contraseña de texto y no en blanco (dice cuál falta), un email con una arroba y sin espacios de hasta 320 caracteres sin contar los de alrededor, una contraseña de hasta 1024 y `remember` sí o no.

| Respuesta | Cuándo |
|---|---|
| 200 `{ token, user }` | Dentro |
| 400 | Lo enviado no vale, con el motivo; o no es JSON |
| 401 | Credenciales incorrectas o cuenta desactivada |
| 404 | Otro método |
| 429 `{ wait }` | Frenado tras cinco fallos |
| 503 | La base no responde |

`POST /api/auth/check`: comprueba el equipo. Si la base rechaza el certificado, recarga los certificados del sistema y vuelve a probar; después mira la VPN resolviendo el nombre interno de `sia-instance.json` (`vpn.probeHost`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Listo |
| 503 `{ error, code, help? }` | Falta algo: `certs` (con la guía), `vpn` o `certs-vpn` |
| 404 | Otro método |

Al entrar o recuperar una sesión, avisa a quien la composición le pasa (la base de conocimiento asignada).

## Cómo se invoca

`rutaSesionGuardada(autenticacion, alEntrar)`, `rutaEntrar(autenticacion, alEntrar)` y `rutaComprobarEquipo(comprobar)`, desde `server/index.js`, que también crea `comprobar` con `crearComprobacionEquipo({ platform, refreshCerts, onVpn, vpnHost })`.

## De qué depende

- Compartido de acceso: las sesiones (`crearAutenticacion`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/client-network.js` (`clientNetworkError`).

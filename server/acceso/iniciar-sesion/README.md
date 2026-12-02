# iniciar-sesion (bridge)

`POST /api/auth/login { email, password, remember }`: entra con la cuenta de la base de la instancia y da a la web un token propio. Valida en la entrada: email y contraseña de texto y no en blanco (dice cuál falta), un email con una arroba y sin espacios de hasta 320 caracteres sin contar los de alrededor, una contraseña de hasta 1024 y `remember` sí o no. Al entrar, avisa a quien le pasa la composición (la base de conocimiento asignada).

| Respuesta | Cuándo |
|---|---|
| 200 `{ token, user }` | Dentro |
| 400 | Lo enviado no vale, con el motivo; o no es JSON |
| 401 | Credenciales incorrectas o cuenta desactivada |
| 404 | Otro método |
| 429 `{ wait }` | Frenado tras cinco fallos |
| 503 | La base no responde |

## Cómo se invoca

`rutaEntrar(autenticacion, alEntrar)`, desde `server/index.js`.

## De qué depende

- Compartido de acceso: las sesiones (`crearAutenticacion`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`autenticacionCon`) y `compartido/pruebas/constantes.js` (`ADMIN` y `CLAVE`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`) en las unitarias, y `shared/pruebas/constantes.js` (`E2E` y `CREDENCIALES`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`) en el e2e.

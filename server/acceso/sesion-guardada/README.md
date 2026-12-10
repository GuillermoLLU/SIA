# sesion-guardada (bridge)

`GET /api/auth/me`: el usuario de la sesión que trae `X-SIA-Auth`, preguntado a la base en ese momento. Es lo que mira la web al abrirse para entrar sin pantalla. Si la sesión vale, avisa a quien le pasa la composición (la base de conocimiento asignada).

| Respuesta | Cuándo |
|---|---|
| 200 `{ user }` | La sesión vale |
| 401 | Sin sesión o ya no vale |
| 404 | Otro método |
| 503 | La base no responde y el JWT ya caducó |

## Cómo se invoca

`rutaSesionGuardada(autenticacion, alEntrar)`, desde `server/index.js`.

## De qué depende

- Compartido de acceso: las sesiones.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`autenticacionCon` y `conToken`) y `compartido/pruebas/constantes.js` (`ADMIN` y `CLAVE`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`).

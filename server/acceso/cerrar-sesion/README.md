# cerrar-sesion (bridge)

`POST /api/auth/logout`: cierra la sesión que trae `X-SIA-Auth`, aquí y en la base, aunque la base no responda; si estaba guardada, la borra de la configuración. Después avisa a quien la composición le pasa (la base de conocimiento asignada). Con un token que no es una sesión, no hace nada y responde igual.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Cerrada, o no había sesión |
| 404 | Otro método |

## Cómo se invoca

`rutaCerrarSesion(autenticacion, alSalir)`, desde `server/index.js`.

## De qué depende

- Compartido de acceso: las sesiones.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`autenticacionCon` y `conToken`) y `compartido/pruebas/constantes.js` (`ADMIN` y `CLAVE`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`).

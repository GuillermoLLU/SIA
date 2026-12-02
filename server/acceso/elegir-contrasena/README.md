# elegir-contrasena (bridge)

`POST /api/auth/password { password }`: cambia la contraseña de quien llama. Pide sesión. La política: texto que no esté en blanco, de 6 a 1024 caracteres, sin exigir tipos de carácter. Tras cambiarla en la base, la marca como elegida por la persona y hace que su siguiente petición vuelva a leer el perfil.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Cambiada |
| 400 | No cumple la política, con el motivo; o no es JSON |
| 401 | Sin sesión |
| 404 | Otro método |
| 503 | La base no responde |

## Cómo se invoca

`rutaElegirContrasena(autenticacion, platform)`, desde `server/index.js`.

## De qué depende

- Compartido de acceso: las sesiones.
- La base de la instancia: `platform.updateOwnPassword` y `platform_password_changed`.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`autenticacionCon` y `conToken`) y `compartido/pruebas/constantes.js` (`ADMIN` y `CLAVE`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`) en las unitarias, y `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`) en el e2e.

# listar-personas (bridge)

`GET /api/users`: las personas del equipo (nombre, email, rol, vistas, regla de priorización, si pueden entrar y su conocimiento), tal como las da la base (`platform_list_users`) con el JWT de quien llama. Pide sesión y la vista Personas (people), que aplica el router.

| Respuesta | Cuándo |
|---|---|
| 200 `{ users }` | Siempre que la base responda |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaListarPersonas(platform)`, desde `server/index.js`, que le pasa `GET /api/users`.

## De qué depende

- La base de la instancia: `platform_list_users`.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConSesion`, `baseFalsa`, `caidaDeLaBase`, `pedir`) y sus constantes en las unitarias, y el arnés de e2e del bridge (`compartido/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

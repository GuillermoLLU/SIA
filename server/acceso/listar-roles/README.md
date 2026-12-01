# listar-roles (bridge)

`GET /api/users/roles`: los roles de la instancia (nombre, vistas, regla de priorización y cuánta gente lo tiene), tal como los da la base (`platform_list_roles`) con el JWT de quien llama. Pide sesión y la vista Personas (people), que aplica el router.

| Respuesta | Cuándo |
|---|---|
| 200 `{ roles }` | Siempre que la base responda |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaListarRoles(platform)`, desde `server/index.js`, que le pasa `GET /api/users/roles`.

## De qué depende

- La base de la instancia: `platform_list_roles`.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConSesion`, `baseFalsa`, `caidaDeLaBase`, `pedir`) y sus constantes en las unitarias, y, del compartido global, el arnés de e2e del bridge (`server/shared/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y `constantes.js`) en el e2e.

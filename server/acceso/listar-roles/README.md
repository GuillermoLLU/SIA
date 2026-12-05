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
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`AGENTE` y `GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

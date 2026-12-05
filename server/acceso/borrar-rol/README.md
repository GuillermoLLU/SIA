# borrar-rol (bridge)

`DELETE /api/users/roles/:id`: borra un rol de la base (`platform_delete_role`) con el JWT de quien llama. Quien lo tenía se queda con sus vistas y su regla, como personalizado; los de serie no se borran (lo decide la base).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Borrado |
| 404 | El id no es de un rol (no es un uuid) |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base lo rechaza (p. ej. 403 «Administrador y Agente no se borran.»); 503 si no responde |

## Cómo se invoca

`rutaBorrarRol(platform)`, desde `server/index.js`, que le pasa `DELETE /api/users/roles/:id`.

## De qué depende

- La base de la instancia: `platform_delete_role`.
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`AGENTE` y `GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

# editar-rol (bridge)

`PUT /api/users/roles/:id { name, views, rule? }`: cambia un rol en la base (`platform_save_role`) con el JWT de quien llama; la base pone sus vistas y su regla a quien lo tiene. Después pone al día las claves de poder de todos en las bases de conocimiento y, si alguna no se pudo, lo dice en `warning` sin deshacer el cambio. Valida la entrada como [crear-rol](../crear-rol/) y, como ella, manda el nombre sin los espacios de alrededor.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, warning? }` | Cambiado |
| 400 | Lo enviado no es un rol válido, con el motivo; o no es JSON |
| 404 | El id no es de un rol (no es un uuid) |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base lo rechaza (p. ej. 403 «No puedes cambiar el rol que tienes tú.»); 503 si no responde |

## Cómo se invoca

`rutaEditarRol(platform, revisarClaves)`, desde `server/index.js`, que le pasa `PUT /api/users/roles/:id` y la revisión de las claves de todo el equipo del conocimiento ([revisar-claves](../../conocimiento/revisar-claves/), que devuelve la lista de problemas).

## De qué depende

- La base de la instancia: `platform_save_role`.
- Dato ajeno (conocimiento): las claves de poder, que pone al día la función que le pasa la composición.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`), `shared/ids.js` (`isUuid`) y `shared/aviso-de-claves.js` (`avisoDeClaves`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`AGENTE` y `GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

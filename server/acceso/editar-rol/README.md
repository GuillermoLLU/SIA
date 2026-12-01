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

`rutaEditarRol(platform, sincronizarClaves)`, desde `server/index.js`, que le pasa `PUT /api/users/roles/:id` y la sincronización de claves del conocimiento (`knowledge.syncPeople`, que devuelve la lista de problemas).

## De qué depende

- La base de la instancia: `platform_save_role`.
- Dato ajeno (conocimiento): las claves de poder, que pone al día la función que le pasa la composición.
- Compartido de acceso: `aviso-de-claves.js` (`avisoDeClaves`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConSesion`, `baseFalsa`, `caidaDeLaBase`, `pedir`) y sus constantes en las unitarias, y el arnés de e2e del bridge (`compartido/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

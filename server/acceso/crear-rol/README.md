# crear-rol (bridge)

`POST /api/users/roles { name, views, rule? }`: crea un rol en la base (`platform_save_role` sin id) con el JWT de quien llama y devuelve su id. Valida en la entrada: un nombre de texto de 1 a 40 caracteres sin contar los espacios de alrededor, contados como la base (un emoji es un carácter), que se manda a la base ya sin esos espacios, una lista de hasta 20 vistas de texto de hasta 40 caracteres y una regla que sea un id, `basic` (la básica que da [listar-reglas](../listar-reglas/) cuando la base aún no la tiene) o nada; `basic` y nada se guardan como la básica (ninguna). Que las vistas existan y que el nombre no se repita lo decide la base.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | Creado |
| 400 | Lo enviado no es un rol válido, con el motivo; o no es JSON |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base lo rechaza (p. ej. 409 «Ya hay un rol con ese nombre.»); 503 si no responde |

## Cómo se invoca

`rutaCrearRol(platform)`, desde `server/index.js`, que le pasa `POST /api/users/roles`.

## De qué depende

- La base de la instancia: `platform_save_role`.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

La validación es la misma que la de [editar-rol](../editar-rol/), duplicada: solo la usan las dos.

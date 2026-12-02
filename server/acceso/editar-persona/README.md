# editar-persona (bridge)

`PUT /api/users/:id { name?, role?, views?, rule?, active?, password? }`: cambia a una persona con el JWT de quien llama. Lo que llega de nombre, rol, vistas, regla y acceso va a la base (`platform_update_user`), que decide quién puede qué: un rol pone sus vistas y su regla, y unas vistas o una regla sueltas la dejan personalizada. La contraseña nueva va después a la Edge Function `sia-users` (`action: 'set_password'`). Si quien llama se cambia a sí mismo, su perfil se vuelve a leer en la sesión para que se vea ya. Si cambian su rol, sus vistas o su acceso, pone al día sus claves de poder y, si alguna no se pudo, lo dice en `warning` sin deshacer el cambio.

Valida en la entrada, cada campo solo si llega: un nombre de 1 a 80 caracteres sin contar los espacios de alrededor (contados como la base, y se manda sin ellos); un rol y una regla que sean ids; unas vistas que sean una lista de hasta 20 nombres de hasta 40 caracteres; un acceso que sea sí o no; y una contraseña que no sea solo espacios, de 6 caracteres o más y que no pase de 72 bytes, el límite de bcrypt con el que la guarda la autenticación de Supabase. La regla `basic` que da [listar-reglas](../listar-reglas/) cuando la base no tiene la de serie no vale aquí: a una persona, la base no le puede quitar la regla.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, warning? }` | Cambiada |
| 400 | Lo enviado no es un cambio válido, con el motivo; o no es JSON |
| 404 | El id no es de una persona (no es un uuid) |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base o la función | Lo rechazan (p. ej. 403 «No puedes cambiar tu propio rol, tus vistas ni tu regla, ni desactivarte.»); 503 si no responden |

## Cómo se invoca

`rutaEditarPersona(platform, sincronizarClaves, refrescarPerfil)`, desde `server/index.js`, que le pasa `PUT /api/users/:id`, la puesta al día de las claves de esa persona ([poner-al-dia-claves](../../conocimiento/poner-al-dia-claves/)) y el refresco del perfil de una sesión (`refreshProfile` de las sesiones de acceso).

## De qué depende

- La base de la instancia (`platform_update_user`) y la Edge Function `sia-users`, por `platform.users`.
- Dato ajeno (conocimiento): las claves de poder, que pone al día la función que le pasa la composición.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`), `shared/ids.js` (`isUuid`) y `shared/aviso-de-claves.js` (`avisoDeClaves`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

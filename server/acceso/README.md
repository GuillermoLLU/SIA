# acceso (bridge)

La mitad del bridge del dominio acceso: las sesiones de quien entra en SIA y su API, la sesión y la vista que exige cada ruta, las personas del equipo, los roles y el estado del candado de la pantalla y su API. La mitad de la web está en [web/src/acceso](../../web/src/acceso/).

| Feature | Ruta |
|---|---|
| [sesion-guardada](sesion-guardada/) | `GET /api/auth/me` |
| [iniciar-sesion](iniciar-sesion/) | `POST /api/auth/login` |
| [comprobar-equipo](comprobar-equipo/) | `POST /api/auth/check` |
| [elegir-contrasena](elegir-contrasena/) | `POST /api/auth/password` |
| [cerrar-sesion](cerrar-sesion/) | `POST /api/auth/logout` |
| [candado-echado](candado-echado/) | Ninguna propia: `server/router.js` la aplica a toda la API |
| [sesion-exigida](sesion-exigida/) | Ninguna propia: `server/router.js` la aplica a toda la API |
| [vista-exigida](vista-exigida/) | Ninguna propia: `server/router.js` la aplica a toda la API |
| [listar-personas](listar-personas/) | `GET /api/users` |
| [dar-de-alta](dar-de-alta/) | `POST /api/users` |
| [editar-persona](editar-persona/) | `PUT /api/users/:id` |
| [borrar-persona](borrar-persona/) | `DELETE /api/users/:id` |
| [listar-roles](listar-roles/) | `GET /api/users/roles` |
| [crear-rol](crear-rol/) | `POST /api/users/roles` |
| [editar-rol](editar-rol/) | `PUT /api/users/roles/:id` |
| [borrar-rol](borrar-rol/) | `DELETE /api/users/roles/:id` |
| [listar-reglas](listar-reglas/) | `GET /api/users/rules` |
| [bloquear](bloquear/) | `POST /api/lock/on` |
| [cambiar-pin](cambiar-pin/) | `PUT /api/lock/key` |
| [desbloquear](desbloquear/) | `POST /api/lock/off` |

`server/index.js` reparte `/api/auth` y `/api/lock` por su acción a la ruta de cada feature, y `GET /api/lock` a la consulta del estado; una acción que no existe da 404. `/api/users` lo reparte por método y forma de la ruta: `/api/users/roles` y `/api/users/rules` a la de cada feature de roles, y lo demás a la de cada feature de personas; lo que no es de ninguna da 404.

## Compartido

- `autenticacion.js`: `crearAutenticacion({ platform, readConfig, writeConfig })` → `{ login, context, refreshProfile, logout }`, las sesiones. Se entra con la cuenta de la base de la instancia; el JWT de Supabase no sale del bridge y la web recibe un token propio. Cada sesión dura 12 h, o 30 días con «Mantener la sesión»; solo estas se guardan, con el refresh token y nunca el JWT ni el token. El JWT se renueva un minuto antes de caducar, una sola vez aunque lo pidan varias peticiones a la vez, y el perfil se vuelve a pedir a la base pasado un minuto. Si la base no responde, se sigue con lo último conocido mientras el JWT valga; una cuenta desactivada o revocada pierde la sesión. Al crearse, recupera las sesiones guardadas vivas y borra las de versiones antiguas, sin refresh token.
- `sesiones.js`: `nuevaSesion` (token aleatorio de 32 bytes, del que se guarda su huella SHA-256), `sesionesVivas` y `sesionDe`.
- `candado.js`: `crearCandado(config)`. Sabe si el candado está echado (en memoria y guardado, para que recargar la ventana o reabrir la app no lo salte) y si hay PIN; prueba un PIN con el freno; pone uno nuevo si son 4 cifras y dice si lo ha puesto; y echa o quita el candado.
- `pin.js`: un PIN son 4 cifras de 0 a 9. Se guarda su derivada con scrypt (32 bytes) y una sal aleatoria de 16 bytes, nunca en claro, y se compara en tiempo constante. Lo que no es un PIN falla sin contar para el freno.
- `freno.js`: cinco fallos seguidos imponen 30 s de espera, en la que ni el PIN ni la contraseña correctos entran. Lo usan el candado y el inicio de sesión, cada uno con el suyo.
- `estado.js`: `rutaEstado(candado)`, `GET /api/lock` → `{ hasKey, locked, len }`; con otro método, 404.
- `aviso-de-claves.js`: `avisoDeClaves(problemas)` → `{ warning }` con el primer problema al poner al día las claves de poder («Hecho, pero sin su clave de poder en la base: …»), o nada si no hubo. Lo usan editar-rol, dar-de-alta y editar-persona.
- `pruebas/ayudantes.js`: además de los ayudantes del candado y las sesiones, `servirConSesion` (sirve una ruta con quien llama ya resuelto: `QUIEN`, de sus constantes), `baseFalsa` (una base de la instancia que responde y apunta cada llamada) y `caidaDeLaBase`, para las pruebas de las rutas de roles.

- `pruebas/ayudantes-e2e.js`: el arnés de los e2e del bridge, sin navegador, que usan candado-echado, sesion-exigida, vista-exigida y las features de personas y de roles. `abrirBridge(t, usuario, { roles, reglas })` arranca el bridge real en dos puertos libres con un HOME temporal y sustituye Supabase por red dentro de su proceso (`supabase-falso.js`: entrar solo con la contraseña de la prueba; el perfil del usuario que se le da; el equipo, que empieza por ese usuario y se da de alta, se cambia y se borra; los roles que se le pasen, que guarda; y las reglas que se le pasen). Después inicia sesión por API y devuelve `{ pedir, token }`: `pedir(ruta, { token, metodo, cuerpo })` pide a la API con o sin esa sesión. Cada prueba tiene el suyo y lo cierra al acabar.

## Quién puede qué

Toda la API solo atiende a esta máquina (`server/router.js`).

- `/api/auth` no pasa por la comprobación de sesión del router: cada ruta mira la suya. Piden sesión `GET /api/auth/me` y `POST /api/auth/password`.
- `GET /api/lock` y `POST /api/lock/off` no piden sesión: la puerta sale antes de iniciar sesión y el PIN es la prueba.
- El resto de la API pide sesión ([sesion-exigida](sesion-exigida/)), salvo los adjuntos y la versión; con la contraseña por elegir, nada más hasta elegirla.
- Las rutas de gestión piden además su vista ([vista-exigida](vista-exigida/)); sin ella, 403.
- `POST /api/lock/on` y `PUT /api/lock/key` piden sesión (`X-SIA-Auth`), que comprueba `quienLlama`, enlazado en la composición con las sesiones. Si no se puede comprobar, se deniega.
- Con el candado echado, el router responde 423 a todo salvo el ping, el inicio de sesión y el propio candado ([candado-echado](candado-echado/)), y los chats no aceptan sockets nuevos.

## Datos

Es dueño de dos claves de la configuración personal (`~/.sia/config.json`):

- `sessions`: las sesiones con «Mantener la sesión», `[{ hash, userId, refreshToken, remember, expires }]`.
- `lock`: el candado, `{ salt, hash, len, locked }`.

El fichero es de la configuración personal; acceso lo lee y escribe por el store que le pasa la composición y no toca el resto.

Lee de la base de la instancia (Supabase) la cuenta, el perfil (`platform_whoami`) y el cambio de contraseña, con el cliente de `server/platform/`. Lee y cambia los roles (`platform_list_roles`, `platform_save_role` y `platform_delete_role`) y lee las reglas de priorización (`platform_list_rules`), que son de incidencias. Lee, da de alta, cambia y borra a las personas del equipo: las lee con `platform_list_users`, cambia su nombre, rol, vistas, regla y acceso con `platform_update_user`, y las da de alta, les pone una contraseña nueva y las borra con la Edge Function `sia-users` (`create`, `set_password` y `delete`).

Del conocimiento, al cambiar personas o roles, pide asignar los proyectos de quien se da de alta y poner al día las claves de poder, con las funciones que le pasa la composición (`knowledge.setProjects` y `knowledge.syncPeople`); esos datos son del conocimiento.

# dar-de-alta (bridge)

`POST /api/users { email, name, password, role?, projects? }`: da de alta a una persona con la Edge Function `sia-users` (`action: 'create'`), con el JWT de quien llama; la función crea su cuenta, que tendrá que cambiar la contraseña al entrar, y le pone el rol (sin él, Agente). Después le asigna los proyectos elegidos y pone al día sus claves de poder en las bases de conocimiento. Si asignar los proyectos falla, la persona queda dada de alta y lo dice en `warning`; si no, el aviso es el de las claves, si alguna no se pudo.

Valida en la entrada, con los límites de la base y de la función:

- un email de hasta 254 caracteres con la forma `algo@algo.algo`, sin espacios; se manda sin espacios alrededor y en minúsculas;
- un nombre de 1 a 80 caracteres sin contar los espacios de alrededor, contados como la base (un emoji es uno), que se manda sin ellos y en mayúsculas, como el asignado de Remedy, para que se vincule con sus issues en la mesa;
- una contraseña que no sea solo espacios, de 6 caracteres o más y que no pase de 72 bytes (un acento ocupa dos y un emoji cuatro), tal cual: la autenticación de Supabase la guarda con bcrypt, que no admite más;
- un rol que sea un id o nada;
- unos proyectos que sean una lista de hasta 1000 ids de proyecto de la base (la huella sha256 de su token: 64 cifras hexadecimales), o nada.

| Respuesta | Cuándo |
|---|---|
| 200 `{ user, warning? }` | Dada de alta |
| 400 | Lo enviado no es un alta válida, con el motivo; o no es JSON |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la función | La función lo rechaza (p. ej. 409 «Ya hay un usuario con ese email.»); 503 si no responde |

## Cómo se invoca

`rutaDarDeAlta(platform, asignarProyectos, sincronizarClaves)`, desde `server/index.js`, que le pasa `POST /api/users`, la asignación de proyectos del conocimiento ([fijar-proyectos](../../conocimiento/fijar-proyectos/)) y la puesta al día de las claves de esa persona ([poner-al-dia-claves](../../conocimiento/poner-al-dia-claves/), que devuelve la lista de problemas).

## De qué depende

- La Edge Function `sia-users` de la instancia, por `platform.users`.
- Dato ajeno (conocimiento): los proyectos de la base y las claves de poder, que asignan y ponen al día las funciones que le pasa la composición; el texto del aviso de asignar es suyo.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`), `shared/ids.js` (`isUuid`) y `shared/aviso-de-claves.js` (`avisoDeClaves`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

La petición a la función (`peticionDeAlta`, en `ayudantes.js`) lleva unitaria (`pruebas/peticion.test.js`) y mutante (`pruebas/mutantes.js`); lo demás, la ruta con una base falsa (`pruebas/rutas.test.js`) y el e2e (`pruebas/dar-de-alta.e2e.js`).

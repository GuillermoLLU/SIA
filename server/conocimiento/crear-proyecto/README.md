# crear-proyecto (bridge)

`POST /api/admin/projects { name }`: crea un proyecto en la base de conocimiento en uso, con lo que necesita para que se pueda dar a las personas: el proyecto, su token propio (`prj-<uuid>`, un grupo de acceso con su nombre y un único permiso sobre el proyecto) y su contexto inicial. Si falla un paso, borra el token y el proyecto para no dejar nada a medias. Devuelve `{ id, name, entries: 0 }`.

Valida en la entrada un nombre de texto de 1 a 80 caracteres, contados como la base (un emoji, uno), que guarda sin espacios alrededor. No crea un proyecto con el nombre de otro que ya está en la base, aunque cambien las mayúsculas: así, mandar dos veces el mismo da de alta uno solo. Lo comprueba leyendo los proyectos antes de crear; la base no lo impide por su cuenta.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id, name, entries }` | Creado |
| 400 | Sin un nombre válido, o lo enviado no es JSON |
| 409 «Ya hay un proyecto con ese nombre.» | Ya hay en la base un proyecto con ese nombre, sin distinguir mayúsculas |
| 403 «Tu clave de poder no abre la Administración.» | La clave de quien llama no abre la Administración de la base |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Administración o sin base en uso (router) |
| 503 | La base no deja leer los proyectos que hay o crear alguna de sus partes, con su motivo |

## Cómo se invoca

`rutaCrearProyecto(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `POST /api/admin/projects` con el contexto del router: el cliente de la base de quien llama (`db`) y sus permisos (`perms`).

## De qué depende

- La base de conocimiento en uso (tablas `projects`, `access_groups`, `access_grants` y `contexts`), por el cliente que le pasa el router.
- Compartido de conocimiento: el aviso de la Administración (`compartido/constantes.js`) y el error con estado (`compartido/errores.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso).

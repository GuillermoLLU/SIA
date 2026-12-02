# borrar-proyecto (bridge)

`DELETE /api/admin/projects/:id`: borra un proyecto de la base de conocimiento en uso con su token; con el token se van sus entradas, enlaces y skills (lo hace la base). Después avisa para que el bridge rehaga su copia de las skills sin las del proyecto. El id es el del proyecto en la base, un entero positivo de hasta 19 cifras; uno que no existe no da error.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Borrado |
| 404 «Ese proyecto no existe.» | El id no es un entero positivo |
| 403 «Tu clave de poder no abre la Administración.» | La clave de quien llama no abre la Administración de la base |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Administración o sin base en uso (router) |
| 503 | La base no deja leer los accesos del proyecto, borrar su token o borrar el proyecto, con su motivo; entonces no avisa |

## Cómo se invoca

`rutaBorrarProyecto(alBorrar)`, desde `server/index.js`, que le pasa `DELETE /api/admin/projects/:id` y lo que hacer después (volver a sincronizar las skills de la base en uso). El router le da el contexto: el cliente de la base de quien llama (`db`) y sus permisos (`perms`).

## De qué depende

- La base de conocimiento en uso (tablas `access_grants`, `access_groups` y `projects`), por el cliente que le pasa el router.
- Compartido de conocimiento: el aviso de la Administración (`compartido/constantes.js`) y el error con estado (`compartido/errores.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso).

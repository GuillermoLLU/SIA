# borrar-enlace (bridge)

`DELETE /api/links/:id`: borra un enlace rápido para todo el equipo. Pide que la clave de poder de quien llama deje editar enlaces (`links`) y que el enlace sea de un proyecto que ve; el id es un entero positivo de hasta 19 cifras.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Borrado |
| 403 «Tu clave de poder no permite editar enlaces.» | La clave no deja editar enlaces |
| 403 «Sin acceso a ese enlace.» | Es de un proyecto que no ve quien llama |
| 404 «ese enlace ya no existe» | No hay un enlace con ese id, o el id no es un entero positivo |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Enlaces o sin base en uso (router) |
| 503 | La base no deja leerlo o borrarlo, con su motivo |

## Cómo se invoca

`rutaBorrarEnlace(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `DELETE /api/links/:id`. El router le da el contexto de la base en uso: su cliente con la clave de quien llama (`db`), lo que abre esa clave (`perms`) y los proyectos que ve quien llama (`projects`, los que dan sus tokens).

## De qué depende

- La base de conocimiento en uso (tabla `project_links`), por el cliente que le pasa el router.
- Compartido de conocimiento: el aviso de los enlaces (`compartido/constantes.js`) y si quien llama ve un proyecto (`compartido/alcance.js`).
- Compartido global: `shared/http.js` (`json` y `failed`) y el error con estado (`shared/con-estado.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (los enlaces y proyectos de prueba, las claves que dejan o no editar enlaces y quien los usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

Leer un enlace por su id, y el formato del id, están duplicados en [editar-enlace](../editar-enlace/): solo los usan las dos.

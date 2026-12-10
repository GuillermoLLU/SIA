# listar-enlaces (bridge)

`GET /api/links`: los enlaces rápidos de los proyectos que ve quien llama, por título, con todos sus campos. Sin proyectos visibles da la lista vacía sin preguntar a la base. Leerlos no pide ningún permiso de la clave de poder; la base vuelve a acotarlos a los proyectos de los tokens.

| Respuesta | Cuándo |
|---|---|
| 200 `[enlace]` | Siempre que la base responda |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Enlaces o sin base en uso (router) |
| 500 | La base no deja leerlos, con su motivo |

## Cómo se invoca

`rutaListarEnlaces(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `GET /api/links`. El router le da el contexto de la base en uso: su cliente con la clave de quien llama (`db`), lo que abre esa clave (`perms`) y los proyectos que ve quien llama (`projects`, los que dan sus tokens).

## De qué depende

- La base de conocimiento en uso (tabla `project_links`), por el cliente que le pasa el router.
- Compartido global: `shared/http.js` (`json`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (los enlaces y proyectos de prueba, las claves que dejan o no editar enlaces y quien los usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

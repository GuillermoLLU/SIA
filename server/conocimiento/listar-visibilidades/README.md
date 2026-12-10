# listar-visibilidades (bridge)

`GET /api/groups`: los proyectos de quien llama, por nombre, para elegir la visibilidad de una skill. Cada uno lleva su nombre y su id, la huella sha256 de su token: el token es una credencial y no llega a la web. Pide que la clave de poder de quien llama abra el Laboratorio (`lab`).

| Respuesta | Cuándo |
|---|---|
| 200 `[{ id, name }]` | Siempre que la base responda |
| 403 «Sin acceso al Laboratorio.» | La clave no abre el Laboratorio |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista que pide la ruta o sin base en uso (router) |
| 500 | La base no deja leerlos, con su motivo |

## Cómo se invoca

`rutaListarVisibilidades(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `GET /api/groups`. Del contexto que da el router usa el cliente de la base con la clave de quien llama (`db`), la base en uso con los tokens de sus proyectos (`base`) y lo que abre esa clave (`perms`).

## De qué depende

- La base de conocimiento en uso (tabla `access_groups`), por el cliente que le pasa el router.
- Compartido de conocimiento: el aviso de sin Laboratorio (`compartido/constantes.js`) y la huella de un token (`compartido/huella.js`).
- Compartido global: `shared/http.js` (`json`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (la base con skills de los e2e y sus tablas, la base de quien llama, la huella de su proyecto, las claves que abren o no el Laboratorio y quien lo usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

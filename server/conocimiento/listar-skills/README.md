# listar-skills (bridge)

`GET /api/skills`: las skills que gestiona quien llama, por id, con todos sus campos. El dueño ve todas; los demás, solo las de sus proyectos (ni las comunes ni las de otros). El proyecto de cada una (`scope`) va como la huella sha256 de su token, que es una credencial y no llega a la web, y con su nombre (`scopeName`); una común no tiene ninguno de los dos, y la de un proyecto que ya no existe, no tiene nombre. No pide ningún permiso de la clave de poder.

| Respuesta | Cuándo |
|---|---|
| 200 `[skill]` | Siempre que la base responda |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista que pide la ruta o sin base en uso (router) |
| 503 | La base no deja leer las skills o los proyectos, con su motivo |

## Cómo se invoca

`rutaListarSkills(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `GET /api/skills`. Del contexto que da el router usa el cliente de la base con la clave de quien llama (`db`), la base en uso con los tokens de sus proyectos (`base`) y lo que abre esa clave (`perms`).

## De qué depende

- La base de conocimiento en uso (tablas `skills` y `access_groups`), por el cliente que le pasa el router.
- Compartido de conocimiento: la huella de un token (`compartido/huella.js`) y el resultado de una consulta a la base (`compartido/resultado.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (las skills de prueba, la base con ellas de los e2e y sus tablas, la base de quien llama, la huella de su proyecto, la clave del dueño y la que solo abre el Laboratorio, y quien lo usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

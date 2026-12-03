# editar-enlace (bridge)

`PUT /api/links/:id { campos que cambian }`: cambia un enlace rápido y lo devuelve. Lo que no llega se conserva (las notas y la imagen también); con la imagen o las notas a nulo o vacías, se quitan. Puede moverlo a otro proyecto que vea quien llama (`project_id`). Apunta cuándo se cambió (`updated_at`). Pide que la clave de poder de quien llama deje editar enlaces (`links`); el id es un entero positivo de hasta 19 cifras.

Valida el enlace que resulta con las mismas reglas que [crear-enlace](../crear-enlace/), y no lo deja con el título de otro enlace del mismo proyecto (su propio título sí).

| Respuesta | Cuándo |
|---|---|
| 200 `enlace` | Cambiado |
| 400 | Algún campo no vale, con su motivo, o lo enviado no es JSON |
| 403 «Tu clave de poder no permite editar enlaces.» | La clave no deja editar enlaces |
| 403 «Sin acceso a ese enlace.» | El enlace no existe o es de un proyecto que no ve quien llama |
| 403 «Sin acceso a ese conocimiento.» | El proyecto al que se mueve no es de los que ve |
| 404 «ese enlace ya no existe» | El id no es un entero positivo |
| 409 «Ya hay un enlace con ese título en ese conocimiento.» | Otro enlace del proyecto ya tiene ese título |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Enlaces o sin base en uso (router) |
| 503 | La base no deja leerlo, leer los del proyecto o cambiarlo, con su motivo |

## Cómo se invoca

`rutaEditarEnlace(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `PUT /api/links/:id`. El router le da el contexto de la base en uso: su cliente con la clave de quien llama (`db`), lo que abre esa clave (`perms`) y los proyectos que ve quien llama (`projects`, los que dan sus tokens).

## De qué depende

- La base de conocimiento en uso (tabla `project_links`), por el cliente que le pasa el router.
- Compartido de conocimiento: el aviso de los enlaces (`compartido/constantes.js`) y si quien llama ve un proyecto (`compartido/alcance.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y el error con estado (`shared/con-estado.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (los enlaces y proyectos de prueba, las claves que dejan o no editar enlaces y quien los usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

La validación de los campos y la comprobación del título repetido (`ayudantes-campos.js` y sus constantes) están duplicadas en [crear-enlace](../crear-enlace/): solo las usan las dos. Leer un enlace por su id, y el formato del id, también están duplicados en [borrar-enlace](../borrar-enlace/).

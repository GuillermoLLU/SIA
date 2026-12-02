# crear-enlace (bridge)

`POST /api/links { project_id, title, url, image?, notes? }`: crea un enlace rápido en un proyecto y lo devuelve con su id. Pide que la clave de poder de quien llama deje editar enlaces (`links`).

Valida en la entrada: el proyecto, un número de los que ve quien llama; un título de texto de 1 a 120 caracteres, contados como la base, sin espacios alrededor; una URL que empiece por `http://` o `https://`, sin espacios alrededor y de hasta 2048 caracteres; una imagen opcional como data URI de PNG, JPEG, GIF, WebP o SVG de hasta 3.000.000 caracteres (unos 2 MB); y unas notas opcionales de texto de hasta 10.000 caracteres. Una imagen o unas notas vacías quedan sin imagen o sin notas. No deja dos enlaces con el mismo título en un mismo proyecto, aunque cambien las mayúsculas: así, mandar dos veces el mismo da de alta uno solo (lo comprueba leyendo los enlaces del proyecto; la base no lo impide).

| Respuesta | Cuándo |
|---|---|
| 200 `enlace` | Creado |
| 400 | Algún campo no vale, con su motivo, o lo enviado no es JSON |
| 403 «Tu clave de poder no permite editar enlaces.» | La clave no deja editar enlaces |
| 403 «Sin acceso a ese conocimiento.» | El proyecto no es de los que ve quien llama |
| 409 «Ya hay un enlace con ese título en ese conocimiento.» | Ya hay en el proyecto un enlace con ese título |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Enlaces o sin base en uso (router) |
| 503 | La base no deja leer los enlaces del proyecto o crearlo, con su motivo |

## Cómo se invoca

`rutaCrearEnlace(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `POST /api/links`. El router le da el contexto de la base en uso: su cliente con la clave de quien llama (`db`), lo que abre esa clave (`perms`) y los proyectos que ve quien llama (`projects`, los que dan sus tokens).

## De qué depende

- La base de conocimiento en uso (tabla `project_links`), por el cliente que le pasa el router.
- Compartido de conocimiento: el aviso de los enlaces (`compartido/constantes.js`), si quien llama ve un proyecto (`compartido/alcance.js`) y el error con estado (`compartido/errores.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (los enlaces y proyectos de prueba, las claves que dejan o no editar enlaces y quien los usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

La validación de los campos y la comprobación del título repetido (`ayudantes-campos.js` y sus constantes) están duplicadas en [editar-enlace](../editar-enlace/): solo las usan las dos.

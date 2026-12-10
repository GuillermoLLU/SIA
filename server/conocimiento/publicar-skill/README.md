# publicar-skill (bridge)

`POST /api/skills/publish { id, files: [{ path, content }], scope? }`: publica una skill en la base de conocimiento, o la cambia si ya estaba, y sincroniza la copia de este equipo. Pide que la clave de poder de quien llama abra el Laboratorio (`lab`). El nombre, la descripción, la categoría, la versión y si está activa salen de la cabecera de `SKILL.md`; unas comillas alrededor de un valor se quitan, pero solo si forman pareja.

`scope` es la visibilidad: la huella sha256 del token de uno de los proyectos de quien llama, que el bridge cambia por el token, o nada para una común. Las comunes solo las crea o edita el dueño; tampoco se puede cambiar de proyecto una común sin serlo.

Valida en la entrada, antes de escribir nada:

- Un id de 2 a 64 letras sin tilde, números, guiones o guiones bajos, que empieza por letra o número.
- Los ficheros, con las mismas reglas que [guardar-borrador](../guardar-borrador/): de 1 a 200, rutas de hasta 200 caracteres que se guardan tal como llegan, contenidos de hasta 1.000.000 de caracteres, sin rutas repetidas ni una que sea a la vez fichero y carpeta de otro. Uno tiene que ser `SKILL.md`, y no puede estar vacío ni ser solo espacios.
- Una visibilidad que sea de alguno de sus proyectos.

Primero guarda la ficha y los ficheros y al final quita los que sobran: si la base falla a mitad, no se pierde ningún fichero. Publicar dos veces lo mismo deja lo mismo.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, id, files }` | Publicada; `files` es cuántos ficheros tiene |
| 400 | El id, los ficheros o la visibilidad no valen, con su motivo, o lo enviado no es JSON |
| 403 «Sin acceso al Laboratorio.» | La clave no abre el Laboratorio |
| 403 «Las skills comunes solo las crea o edita quien tiene Administración. Elige un proyecto en «Visibilidad».» | Es común, o va a serlo, y quien llama no es el dueño |
| 413 «Lo enviado es demasiado grande.» | Pasa de 40.000.000 de caracteres (`shared/http.js`) |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista que pide la ruta o sin base en uso (router) |
| 503 | La base no deja leerla o guardarla, con su motivo |

## Cómo se invoca

`rutaPublicarSkill(sincronizar)(req, res, partes, contexto)`, desde `server/index.js`, que la crea con la bajada de skills ([sincronizar-skills](../sincronizar-skills/)) y le pasa `POST /api/skills/publish`. Del contexto que da el router usa el cliente de la base con la clave de quien llama (`db`), la base en uso con los tokens de sus proyectos (`base`) y lo que abre esa clave (`perms`).

## De qué depende

- La base de conocimiento en uso (tablas `skills` y `skill_files`), por el cliente que le pasa el router.
- Compartido de conocimiento: la forma del id de una skill, su aviso y el de sin Laboratorio (`compartido/constantes.js`), la huella de un token (`compartido/huella.js`) y el resultado de una consulta a la base (`compartido/resultado.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/ficha-de-skill.js` (`fichaDe`, la ficha que sale de la cabecera de `SKILL.md`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`esperarA`, `servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (las skills de prueba, la base con ellas de los e2e y sus tablas, la base de quien llama, la huella de su proyecto, las claves del dueño y las que abren o no el Laboratorio, y quien lo usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

La validación de los ficheros (`ayudantes-ficheros.js` y sus constantes) está duplicada en [guardar-borrador](../guardar-borrador/), y saber si una skill es común, en [borrar-skill](../borrar-skill/): solo las usan las dos.

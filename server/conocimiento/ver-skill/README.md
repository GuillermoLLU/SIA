# ver-skill (bridge)

`GET /api/skills/:id`: una skill publicada con todos sus campos y sus ficheros (`files: [{ path, content }]`), por ruta. Su proyecto (`scope`) va como la huella sha256 de su token, que es una credencial y no llega a la web; una común no lo tiene. Qué skills se ven lo decide la base con los tokens de quien llama. El id llega codificado como parte de la ruta.

| Respuesta | Cuándo |
|---|---|
| 200 `skill` con sus `files` | La skill existe y la base la deja ver |
| 400 «id inválido» | El id no tiene la forma del de una skill o no se puede descodificar |
| 404 «skill no encontrada» | No hay una skill con ese id, o no es de las que deja ver la base |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista que pide la ruta o sin base en uso (router) |
| 503 | La base no deja leer la skill o sus ficheros, con su motivo |

## Cómo se invoca

`rutaVerSkill(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `GET /api/skills/:id` con las partes desde `skills`. Del contexto que da el router usa el cliente de la base con la clave de quien llama (`db`).

## De qué depende

- La base de conocimiento en uso (tablas `skills` y `skill_files`), por el cliente que le pasa el router.
- Compartido de conocimiento: el id de una skill (`compartido/id-de-skill.js`), su aviso (`compartido/constantes.js`), la huella de un token (`compartido/huella.js`) y el resultado de una consulta a la base (`compartido/resultado.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto` y `baseDeTablasFalsa`) y `compartido/pruebas/constantes.js` (las skills de prueba, la base con ellas de los e2e y sus tablas, la huella de su proyecto, los ids que valen y los que no, y quien lo usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

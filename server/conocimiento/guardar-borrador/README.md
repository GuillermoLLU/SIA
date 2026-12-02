# guardar-borrador (bridge)

`PUT /api/drafts/:id { files: [{ path, content }] }`: guarda un borrador del Laboratorio en este equipo, desde cero: lo que tuviera antes se va. Pide que la clave de poder de quien llama abra el Laboratorio (`lab`). El id es el de una skill, como en [ver-borrador](../ver-borrador/).

Valida en la entrada, antes de escribir nada:

- Entre 1 y 200 ficheros, cada uno con su ruta y su contenido como texto.
- Una ruta relativa de hasta 200 caracteres, con carpetas y nombres de letras (también con tilde), números, espacios, puntos, guiones, guiones bajos o paréntesis. Cada tramo empieza por letra, número o guion bajo y no acaba en punto ni en espacio. Así no sale de la carpeta del borrador ni crea nombres que Windows no admite.
- Un contenido de hasta 1.000.000 de caracteres, contados como se ven (un emoji es uno).
- Ninguna ruta repetida, aunque cambien las mayúsculas, que en Windows y macOS serían el mismo fichero.

Las barras invertidas, las barras dobles y los `./` se limpian: `phases\01.md` se guarda como `phases/01.md`.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Guardado |
| 400 | El id no vale, lo enviado no es JSON o los ficheros no valen, con su motivo |
| 403 «Sin acceso al Laboratorio.» | La clave no abre el Laboratorio |
| 413 «Lo enviado es demasiado grande.» | Pasa de 40.000.000 de caracteres (`shared/http.js`) |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Laboratorio o sin base en uso (router) |
| 500 «Error interno.» | No se puede escribir (el motivo, solo en el registro del bridge) |

## Cómo se invoca

`rutaGuardarBorrador(carpeta)(req, res, partes, contexto)`, desde `server/index.js`, que la crea con la carpeta de borradores del workspace y le pasa `PUT /api/drafts/:id`. Del contexto que da el router usa lo que abre la clave de quien llama (`perms`).

## De qué depende

- Los borradores en disco, en la carpeta que le da la composición.
- Compartido de conocimiento: el id de una skill (`compartido/id-de-skill.js`) y los avisos de sin Laboratorio y de id inválido (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto`, `carpetaTemporal` y `ponerBorrador`) y `compartido/pruebas/constantes.js` (el borrador de prueba, los ids que valen y los que no, las claves que abren o no el Laboratorio y quien lo usa en los e2e con su base).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`).

En las pruebas, `pruebas/ayudantes.js` lee lo que queda en disco para comprobarlo.

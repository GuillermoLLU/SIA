# borrar-borrador (bridge)

`DELETE /api/drafts/:id`: borra un borrador del Laboratorio de este equipo, con todos sus ficheros. Borrar uno que ya no está no falla: borrarlo dos veces deja lo mismo. Pide que la clave de poder de quien llama abra el Laboratorio (`lab`). El id es el de una skill, como en [ver-borrador](../ver-borrador/).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Borrado, o ya no estaba |
| 400 «id inválido» | El id no tiene la forma de una skill o no se puede descodificar |
| 403 «Sin acceso al Laboratorio.» | La clave no abre el Laboratorio |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Laboratorio o sin base en uso (router) |
| 500 «Error interno.» | No se puede borrar (el motivo, solo en el registro del bridge) |

## Cómo se invoca

`rutaBorrarBorrador(carpeta)(req, res, partes, contexto)`, desde `server/index.js`, que la crea con la carpeta de borradores del workspace y le pasa `DELETE /api/drafts/:id`. Del contexto que da el router usa lo que abre la clave de quien llama (`perms`).

## De qué depende

- Los borradores en disco, en la carpeta que le da la composición.
- Compartido de conocimiento: el id de una skill (`compartido/id-de-skill.js`) y los avisos de sin Laboratorio y de id inválido (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto`, `carpetaTemporal` y `ponerBorrador`) y `compartido/pruebas/constantes.js` (el borrador de prueba, los ids que valen y los que no, las claves que abren o no el Laboratorio y quien lo usa en los e2e con su base).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`).

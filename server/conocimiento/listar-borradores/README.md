# listar-borradores (bridge)

`GET /api/drafts`: los borradores del Laboratorio guardados en este equipo, el id de cada uno (el nombre de su carpeta). Solo cuentan las carpetas con forma de id de skill: lo que deje aparte un guardado cortado (`.<id>` y `.<id>.anterior`) no sale. Sin ninguno guardado todavía, la lista vacía. Pide que la clave de poder de quien llama abra el Laboratorio (`lab`).

| Respuesta | Cuándo |
|---|---|
| 200 `[id]` | Siempre que se pueda leer la carpeta |
| 403 «Sin acceso al Laboratorio.» | La clave no abre el Laboratorio |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista Laboratorio o sin base en uso (router) |
| 500 «Error interno.» | No se puede leer la carpeta (el motivo, solo en el registro del bridge) |

## Cómo se invoca

`rutaListarBorradores(carpeta)(req, res, partes, contexto)`, desde `server/index.js`, que la crea con la carpeta de borradores del workspace (`lab-drafts`) y le pasa `GET /api/drafts`. Del contexto que da el router usa lo que abre la clave de quien llama (`perms`).

## De qué depende

- Los borradores en disco, en la carpeta que le da la composición.
- Compartido de conocimiento: el aviso de sin Laboratorio y la forma del id de una skill (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto`, `carpetaTemporal` y `ponerBorrador`) y `compartido/pruebas/constantes.js` (el borrador de prueba, las claves que abren o no el Laboratorio y quien lo usa en los e2e con su base).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`).

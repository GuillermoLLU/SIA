# borrar-skill (bridge)

`DELETE /api/skills/:id`: borra una skill publicada para todo el equipo, con sus ficheros, quita su copia de este equipo y sincroniza. Borrar una que ya no está no falla: borrarla dos veces deja lo mismo. Pide que la clave de poder de quien llama abra el Laboratorio (`lab`); las comunes solo las borra el dueño. El id llega codificado como parte de la ruta.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, deleted }` | Borrada, o ya no estaba |
| 400 «id inválido» | El id no tiene la forma del de una skill o no se puede descodificar |
| 403 «Sin acceso al Laboratorio.» | La clave no abre el Laboratorio |
| 403 «Las skills comunes solo las borra quien tiene Administración.» | Es común y quien llama no es el dueño |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista que pide la ruta o sin base en uso (router) |
| 500 «Error interno.» | No se puede quitar la copia de este equipo (el motivo, solo en el registro del bridge) |
| 503 | La base no deja leerla o borrarla, con su motivo |

## Cómo se invoca

`rutaBorrarSkill(carpetaDe, sincronizar)(req, res, partes, contexto)`, desde `server/index.js`, que la crea con la carpeta de las skills de cada base en el workspace y la bajada de skills ([sincronizar-skills](../sincronizar-skills/)) y le pasa `DELETE /api/skills/:id` con las partes desde `skills`. Del contexto que da el router usa el cliente de la base con la clave de quien llama (`db`), la base en uso (`base`) y lo que abre esa clave (`perms`).

## De qué depende

- La base de conocimiento en uso (tabla `skills`; sus ficheros caen con ella), por el cliente que le pasa el router.
- La copia de las skills en disco, en la carpeta que le da la composición.
- Compartido de conocimiento: el id de una skill (`compartido/id-de-skill.js`), los avisos de id inválido y de sin Laboratorio (`compartido/constantes.js`) y el resultado de una consulta a la base (`compartido/resultado.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`esperarA`, `servirConContexto`, `baseDeTablasFalsa`, `carpetaTemporal` y `ponerBorrador`) y `compartido/pruebas/constantes.js` (las skills de prueba, la base con ellas de los e2e, la base de quien llama, un borrador de prueba, los ids que valen y los que no, las claves del dueño y las que abren o no el Laboratorio, y quien lo usa en los e2e).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

Saber si una skill es común está duplicado en [publicar-skill](../publicar-skill/): solo lo usan las dos.

# ver-base (bridge)

`GET /api/knowledge/base`: la base de conocimiento de la instancia con sus proyectos, `{ id, name, groups: [{ id, name }] | null, groupsError }`, o `null` si la instancia aún no tiene base. Los proyectos van por nombre, en el orden del español, y el id de cada uno es la huella sha256 de su token, así que la web los marca sin ver nunca un token. Sin la clave del dueño en la instancia, `groups` es `null`; si esa clave no abre la Administración de la base o la base no deja leerlos, `groupsError` dice por qué.

Lee la base y su acceso de la instancia con el JWT de quien llama, y los proyectos (la tabla `access_groups`) de la propia base con la clave del dueño, después de que la base confirme que esa clave abre la Administración (`sia_status`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ base }` | Siempre que la instancia responda |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base de la instancia lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerBase(platform)`, desde `server/index.js`, que le pasa `GET /api/knowledge/base` y el cliente de la base de la instancia.

## De qué depende

- La base de la instancia (`platform_list_bases` y `platform_base_access`), por el cliente que le pasa la composición, y la base de conocimiento, con supabase-js.
- Compartido de conocimiento: la huella de un token (`compartido/huella.js`), las cabeceras con las que se abre una base (`compartido/cabeceras.js`) y lo que abre una clave (`compartido/perms.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`) y `compartido/pruebas/constantes.js`.

Sus pruebas llevan su propia base de conocimiento falsa, que responde a su estado y a sus proyectos solo con la clave del dueño (`pruebas/ayudantes.js`: `baseDeProyectosFalsa`), duplicada en [fijar-proyectos](../fijar-proyectos/): solo la usan las dos.

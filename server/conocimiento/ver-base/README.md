# ver-base (bridge)

`GET /api/knowledge/base`: la base de conocimiento de la instancia con sus proyectos, `{ id, name, groups: [{ id, name }] | null, groupsError }`, o `null` si la instancia aún no tiene base. El id de cada proyecto es la huella sha256 de su token, así que la web los marca sin ver nunca un token. Sin la clave del dueño, `groups` es `null`; si no se pueden leer, `groupsError` dice por qué.

| Respuesta | Cuándo |
|---|---|
| 200 `{ base }` | Siempre que la instancia responda |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | La base de la instancia lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerBase(leerBase)`, desde `server/index.js`, que le pasa `GET /api/knowledge/base` y la lectura de la base del servicio de conocimiento (`knowledge.base`).

## De qué depende

- El servicio de conocimiento (`server/knowledge/`), por la función que le pasa la composición.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/constantes.js` (`GESTORA` y `BASE_E2E`).

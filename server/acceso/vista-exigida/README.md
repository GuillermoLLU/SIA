# vista-exigida (bridge)

Qué vista exige cada ruta de la API. La web esconde lo que la persona no tiene, y el bridge lo rechaza igual aunque se llame a mano o lo abra una clave de poder. Las vistas de cada persona las da la base de la instancia (`views` de su perfil).

| Ruta | Vista |
|---|---|
| `/api/admin/…`, salvo `/api/admin/check` | `admin` |
| `/api/links/…` | `links` |
| `/api/issues/…` | `issues` |
| `/api/backlog/…` | `backlog` |
| `/api/metrics/…` | `metrics` |
| `/api/drafts/…`, `/api/groups/…`, `DELETE /api/skills/…` y `/api/skills/publish` | `lab` |
| `/api/users/…` y `/api/knowledge/…` | `people` |

Lo demás solo pide sesión. Sin una lista de vistas en el perfil, una ruta que exige vista se deniega. Una vista nueva que abra rutas propias se añade en `constantes.js`.

## Cómo se invoca

`rutaPermitida(usuario, partes, metodo)` → `true` o `false`, desde `server/router.js`, con la ruta partida por `/` (`partes[0]` es `api`). Con `false`, el router responde 403 `{ error: 'No tienes acceso a esto.' }`.

## De qué depende

De nada fuera de su carpeta. Lee las vistas del perfil que trae la sesión.

## Pruebas

- `pruebas/vista-exigida.test.js`: cada ruta con su vista y sin ella, las que solo piden sesión y los perfiles sin lista de vistas.
- `pruebas/vista-exigida.e2e.js`: por la API real. Usa el arnés de e2e del bridge, sin navegador, en `pruebas/ayudantes-e2e.js` ([sesion-exigida](../sesion-exigida/) tiene su propia copia). `abrirBridge(t, usuario)` arranca el bridge real en dos puertos libres con un HOME temporal y sustituye Supabase por red dentro de su proceso (`pruebas/supabase-falso.js`: entrar solo con la contraseña de la prueba y el perfil del usuario que se le da). Después inicia sesión por API y devuelve cómo pedir a la API con esa sesión. Cada prueba tiene el suyo y lo cierra al acabar. Si lo usan tres o más features, se promueve al compartido de acceso.

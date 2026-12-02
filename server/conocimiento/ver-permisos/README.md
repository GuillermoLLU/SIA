# ver-permisos (bridge)

`GET /api/admin/check`: lo que abre en la base de conocimiento en uso la clave de poder de quien llama, `{ base: { perms } }`, con `perms` `{ name, owner, lab, admin, links }` o `null` sin clave. La web lo mira para saber si enseña la Administración, las skills de proyecto y los enlaces. Es la única ruta de `/api/admin` que no pide la vista Administración: solo sesión.

## Cómo se invoca

`rutaVerPermisos(req, res, partes, contexto)`, desde `server/index.js`, que le pasa `GET /api/admin/check` con el contexto que arma el router: los permisos de la clave (`contexto.perms`, que el cliente de la base pide a `sia_status` y guarda 15 s).

## De qué depende

- Compartido global: `shared/http.js` (`json`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`servirConContexto`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso).

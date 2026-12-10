# permisos-en-la-base (bridge)

Lo que abre en una base la clave de poder con la que se abre: `{ name, owner, lab, admin, links }`, o `null` sin base, sin clave o si la base no la conoce. Son para dar mensajes claros: quien lo impone es la base.

## Cómo se invoca

`crearPermisosEnLaBase(estadoDeLaBase)` → `(base)`, desde `server/index.js`, con [estado-de-la-base](../estado-de-la-base/). Lo usa el router, en el contexto que da a las rutas (`perms`).

## De qué depende

- Compartido de conocimiento: lo que abre una clave (`compartido/perms.js`, `permsFromRow`).

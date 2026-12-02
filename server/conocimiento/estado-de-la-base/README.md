# estado-de-la-base (bridge)

Lo que dice de sí misma una base a quien la abre con su clave de poder (`sia_status`): la versión de su esquema y qué abre esa clave. Lo guarda 15 segundos por base y clave, también si no responde. Sin base, o si la base no responde con un objeto, no hay estado (`null`).

## Cómo se invoca

`crearEstadoDeLaBase(abrirBase, guardados)` → `(base)`, desde `server/index.js`, con [abrir-base](../abrir-base/) y el mapa de lo guardado, que la composición vacía al cambiar la base en uso. Lo usan [permisos-en-la-base](../permisos-en-la-base/) y [esquema-de-la-base](../esquema-de-la-base/), por la composición.

## De qué depende

- La base de conocimiento (`sia_status`), por el cliente que le da la composición.

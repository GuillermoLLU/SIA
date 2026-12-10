# abrir-base (bridge)

El cliente de una base de conocimiento, con su clave publicable y las cabeceras con las que la base decide qué deja ver: los tokens de los proyectos de la persona y su clave de poder. Quién ve qué lo decide la base (Row Level Security), no el bridge: con la clave publicable a secas no se ve nada. La misma conexión (dirección, clave y cabeceras) da siempre el mismo cliente.

## Cómo se invoca

`crearAbrirBase({ createClient, fetch })` → `(base)`, desde `server/index.js`, con el `createClient` de supabase-js y el `fetch` que tolera el proxy corporativo. Lo usan el contexto que arma el router, [estado-de-la-base](../estado-de-la-base/), [proyectos-visibles](../proyectos-visibles/) y [sincronizar-skills](../sincronizar-skills/), por la composición.

## De qué depende

- Compartido de conocimiento: las cabeceras con las que se abre una base (`compartido/cabeceras.js`).

# esquema-de-la-base (bridge)

Si una base necesita que se le ejecute el SQL de montaje: cuando su estado no dice una versión del esquema igual o posterior a la 2, que es la que escribe `supabase-schema.sql`. Hasta entonces no se usa.

## Cómo se invoca

`crearNecesitaEsquema(estadoDeLaBase)` → `(base)`, desde `server/index.js`, con [estado-de-la-base](../estado-de-la-base/). Lo usan [proyectos-visibles](../proyectos-visibles/) y [sincronizar-skills](../sincronizar-skills/), por la composición.

## De qué depende

Solo de lo que le pasa la composición.

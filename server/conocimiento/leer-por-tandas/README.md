# leer-por-tandas (bridge)

Lee todas las filas de una consulta a la base, de 1000 en 1000: PostgREST da como mucho 1000 por consulta, sin avisar de que recorta. La consulta se crea para cada tanda y tiene que llevar un orden estable, o las tandas se solaparían o saltarían filas. Da `{ data, error }`, como supabase-js; si una tanda falla, solo el error.

## Cómo se invoca

`leerPorTandas(consulta)`, desde `server/index.js`, que se la pasa a [listar-proyectos](../listar-proyectos/) y a [sincronizar-skills](../sincronizar-skills/).

## De qué depende

Solo de la consulta que le pasan.

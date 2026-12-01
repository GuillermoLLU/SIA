# conocimiento (bridge)

La mitad del bridge del dominio conocimiento: la base de conocimiento de la instancia y qué proyectos de ella ve cada persona. Se migra feature a feature desde `server/knowledge/`, que sigue llevando el servicio (leer la base y sus proyectos, asignarlos y poner al día las claves de poder) mientras tanto.

| Feature | Ruta |
|---|---|
| [ver-base](ver-base/) | `GET /api/knowledge/base` |
| [asignar-proyectos](asignar-proyectos/) | `PUT /api/knowledge/people/:id/projects` |

`server/index.js` reparte `/api/knowledge` por método y forma de la ruta a la de cada feature y les pasa las funciones del servicio de conocimiento que necesitan; lo que no es de ninguna da 404.

## Compartido

Aún no tiene: lo que comparten sus features lo pasa la composición. Sus pruebas usan los ayudantes del compartido global, en [server/shared/pruebas](../shared/pruebas/).

## Quién puede qué

Las dos rutas piden sesión y la vista Personas (people), que aplica el router ([vista-exigida](../acceso/vista-exigida/)). La base de la instancia vuelve a comprobarlo todo con el JWT de quien llama.

## Datos

No es dueño de datos propios en el bridge. Lee de la base de la instancia la base de conocimiento y su acceso (`platform_list_bases`, `platform_base_access`) y guarda lo asignado a cada persona (`platform_set_knowledge`); de la base de conocimiento lee sus proyectos (la tabla `access_groups`) con la clave del dueño. Todo, por el servicio que le pasa la composición.

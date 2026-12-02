# conocimiento (bridge)

La mitad del bridge del dominio conocimiento: la base de conocimiento de la instancia, qué proyectos de ella ve cada persona y la clave de poder con la que cada persona la abre. Se migra feature a feature desde `server/knowledge/`, que sigue llevando lo asignado a quien inicia sesión (`knowledge.mine` y `assigned-base.js`) mientras tanto.

| Feature | Entrada |
|---|---|
| [ver-base](ver-base/) | `GET /api/knowledge/base` |
| [asignar-proyectos](asignar-proyectos/) | `PUT /api/knowledge/people/:id/projects` |
| [fijar-proyectos](fijar-proyectos/) | Los proyectos de una persona, al asignarlos y al darla de alta |
| [poner-al-dia-claves](poner-al-dia-claves/) | La clave de una persona, tras darla de alta, cambiarle el acceso o asignarle proyectos |
| [quitar-claves](quitar-claves/) | La clave de una persona, antes de borrarla |
| [revisar-claves](revisar-claves/) | Las de todo el equipo, al cambiar un rol y al entrar quien gestiona Personas |

`server/index.js` reparte `/api/knowledge` por método y forma de la ruta a la de cada feature; lo que no es de ninguna da 404. Crea fijar-proyectos y las tres features de claves con el cliente de la instancia y se las pasa a las features que las provocan, de este dominio y de acceso.

## Compartido

Lo usan las tres features de claves de poder:

- `cola.js`: `enCola(tarea)`, que pone en fila todo lo que toca claves para que nunca se crucen dos (crearían dos claves para la misma persona). Una tarea que falla no para a las siguientes.
- `lecturas.js`: `leerConexiones(platform, jwt)`, cómo abrir cada base con la clave del dueño (`platform_base_access`), y `clavesPorBase(filas)`, las claves guardadas de una persona por base.
- `aplicar-plan.js`: `aplicarPlan(platform, jwt, persona, conexiones, actuales)`, que deja la clave de una persona como piden sus vistas y su acceso, con lo que hace cada paso en `ayudantes-plan.js`, y devuelve los problemas.
- `claves-de-la-base.js`: crear, cambiar y quitar una clave en la tabla `power_keys` de la base, con la clave del dueño (`ayudantes-claves.js`: abrir la tabla y convertir un rechazo de la base en su motivo).
- `problemas.js`: `problemasDe(pasos)`, que hace los pasos uno a uno y junta el motivo de los que fallan.
- `constantes.js`: las vistas que son un permiso en la base (`lab` y `links`) y el prefijo de las claves de SIA (`SIA · `).

En `pruebas/` están sus propias pruebas (la cola y las claves de la base) y lo que comparten las de las features:

- La instancia falsa (`plataformaFalsa`): da las personas, la base y su acceso, guarda las claves de cada persona, anota cada llamada y falla donde se le pida. La usan las tres de claves, ver-base y fijar-proyectos.
- La tabla `power_keys` falsa de la base, que solo responde con la clave del dueño (`baseDeClavesFalsa`) o lo rechaza todo (`baseQueRechaza`), para las tres de claves.
- Las constantes: la gestora y la base de los e2e (`GESTORA` y `BASE_E2E`), el proyecto de esa base (`PROYECTO_1`) y las personas, conexiones y permisos de prueba.

El resto de ayudantes de prueba son del compartido global, en [server/shared/pruebas](../shared/pruebas/).

## Quién puede qué

Las dos rutas piden sesión y la vista Personas (people), que aplica el router ([vista-exigida](../acceso/vista-exigida/)). Las claves de poder se tocan con el JWT de quien actúa, y la base de la instancia solo deja leer el acceso a la base y las claves guardadas a quien tiene Personas. En la base de conocimiento, solo la clave del dueño gestiona `power_keys`.

## Datos

Es dueño de las claves de poder de cada persona: la base de conocimiento las guarda en su tabla `power_keys` y la instancia guarda cuál es la de cada persona (`platform_person_keys` y `platform_set_person_key`). Lee de la base de la instancia la base de conocimiento y su acceso (`platform_list_bases`, `platform_base_access`) y guarda lo asignado a cada persona (`platform_set_knowledge`); de la base de conocimiento lee sus proyectos (la tabla `access_groups`) con la clave del dueño. De acceso lee las personas del equipo (`platform_list_users`).

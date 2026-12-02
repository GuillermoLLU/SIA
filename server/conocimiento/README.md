# conocimiento (bridge)

La mitad del bridge del dominio conocimiento: la base de conocimiento de la instancia, qué proyectos de ella ve cada persona, la clave de poder con la que cada persona la abre, la base asignada a quien inicia sesión, la que usa este bridge, su Administración (los proyectos de esa base), los enlaces rápidos de cada proyecto y el Laboratorio de skills: las publicadas en esa base, su copia en este equipo y los borradores, que se guardan en él.

| Feature | Entrada |
|---|---|
| [ver-base](ver-base/) | `GET /api/knowledge/base` |
| [asignar-proyectos](asignar-proyectos/) | `PUT /api/knowledge/people/:id/projects` |
| [fijar-proyectos](fijar-proyectos/) | Los proyectos de una persona, al asignarlos y al darla de alta |
| [poner-al-dia-claves](poner-al-dia-claves/) | La clave de una persona, tras darla de alta, cambiarle el acceso o asignarle proyectos |
| [quitar-claves](quitar-claves/) | La clave de una persona, antes de borrarla |
| [revisar-claves](revisar-claves/) | Las de todo el equipo, al cambiar un rol y al entrar quien gestiona Personas |
| [cargar-base-asignada](cargar-base-asignada/) | La base de quien entra, al iniciar sesión o abrir con la sesión guardada |
| [recargar-base-asignada](recargar-base-asignada/) | La de quien llama, tras cambiar lo asignado |
| [asegurar-base-asignada](asegurar-base-asignada/) | La de quien llama, cuando una petición la necesita y no está cargada |
| [abrir-base](abrir-base/) | El cliente de una base, con los tokens y la clave de quien la abre |
| [estado-de-la-base](estado-de-la-base/) | Lo que dice de sí misma una base, guardado 15 segundos |
| [permisos-en-la-base](permisos-en-la-base/) | Lo que abre en ella la clave de poder |
| [esquema-de-la-base](esquema-de-la-base/) | Si necesita que se le ejecute el SQL de montaje |
| [proyectos-visibles](proyectos-visibles/) | Los proyectos de una base que ve quien la abre, para los chats, los enlaces y su ruta |
| [listar-proyectos-visibles](listar-proyectos-visibles/) | `GET /api/access/projects` |
| [leer-por-tandas](leer-por-tandas/) | Leer todas las filas de una consulta, de 1000 en 1000 |
| [base-exigida](base-exigida/) | Lo que necesita la base no sigue si no hay ninguna en uso |
| [ver-permisos](ver-permisos/) | `GET /api/admin/check` |
| [listar-proyectos](listar-proyectos/) | `GET /api/admin/projects` |
| [crear-proyecto](crear-proyecto/) | `POST /api/admin/projects` |
| [borrar-proyecto](borrar-proyecto/) | `DELETE /api/admin/projects/:id` |
| [listar-enlaces](listar-enlaces/) | `GET /api/links` |
| [crear-enlace](crear-enlace/) | `POST /api/links` |
| [editar-enlace](editar-enlace/) | `PUT /api/links/:id` |
| [borrar-enlace](borrar-enlace/) | `DELETE /api/links/:id` |
| [listar-visibilidades](listar-visibilidades/) | `GET /api/groups` |
| [listar-skills](listar-skills/) | `GET /api/skills` |
| [ver-skill](ver-skill/) | `GET /api/skills/:id` |
| [publicar-skill](publicar-skill/) | `POST /api/skills/publish` |
| [refrescar-skills](refrescar-skills/) | `POST /api/skills/refresh` |
| [borrar-skill](borrar-skill/) | `DELETE /api/skills/:id` |
| [sincronizar-skills](sincronizar-skills/) | Bajar a este equipo las skills de la base, al cambiar de base y tras publicar, refrescar o borrar una |
| [poner-al-dia-skills](poner-al-dia-skills/) | Bajarlas si hace más de un minuto, al conectarse a los chats |
| [catalogo-de-skills](catalogo-de-skills/) | Las que enseña la paleta, al refrescar y al conectarse a los chats |
| [listar-borradores](listar-borradores/) | `GET /api/drafts` |
| [ver-borrador](ver-borrador/) | `GET /api/drafts/:id` |
| [guardar-borrador](guardar-borrador/) | `PUT /api/drafts/:id` |
| [borrar-borrador](borrar-borrador/) | `DELETE /api/drafts/:id` |

`server/index.js` reparte `/api/knowledge`, `/api/admin`, `/api/access`, `/api/links`, `/api/skills`, `/api/groups` y `/api/drafts` por método y forma de la ruta a la de cada feature; lo que no es de ninguna da 404. A todas menos a las de `/api/knowledge` el router les da el contexto de la base en uso: la propia base (`base`), su cliente con la clave de quien llama (`db`, de abrir-base) y lo que esa clave abre (`perms`, de permisos-en-la-base); a las de enlaces, también los proyectos que ve quien llama (`projects`, de proyectos-visibles). Sin base en uso responde con base-exigida. La composición crea abrir-base, se la da a estado-de-la-base, esta a permisos-en-la-base y a esquema-de-la-base, y abrir-base y esquema-de-la-base a proyectos-visibles, que da también a saludar y a lanzar-chat (del asistente) y a listar-proyectos-visibles. Las de borradores las crea con la carpeta de borradores del workspace (`lab-drafts`); crea sincronizar-skills con abrir-base, esquema-de-la-base, la lectura por tandas (que da también a listar-proyectos), el cambio de nombre del servidor de conocimiento y la carpeta de las skills de cada base, y se la pasa a publicar, refrescar y borrar una skill, a borrar-proyecto y a poner-al-dia-skills, que da a saludar; a refrescar y a saludar, también el catálogo de la paleta, y a borrar una skill, la carpeta de las de cada base. Crea fijar-proyectos y las tres features de claves con el cliente de la instancia, y las tres de la base asignada con ese cliente, las sesiones de acceso y la base en uso, y se las pasa a quien las provoca: features de este dominio y de acceso, y el router. La base en uso la crea con lo que hacer cuando cambia (vaciar lo guardado de su estado, decirlo en el registro, quitar el rincón de las demás bases y bajar las skills), da su `actual` al router, a saludar, a lanzar-chat y a Administración, y su `olvidar` a cerrar-sesion.

## Compartido

Lo usan fijar-proyectos, las tres de proyectos de la Administración, crear-enlace, editar-enlace, borrar-enlace y `resultado.js`: `errores.js`, `conEstado(status, mensaje)`, el error con el estado HTTP con que responde la ruta.

Lo usan crear-enlace, editar-enlace y borrar-enlace: `alcance.js`, `alcanza(proyectos, id)`, si un proyecto es de los que ve quien llama.

Lo usan ver-base, fijar-proyectos, listar-visibilidades, listar-skills, ver-skill y publicar-skill: `huella.js`, `huella(token)`, la huella sha256 del token de un proyecto, con la que se le nombra fuera del bridge sin enseñar el token.

Lo usan abrir-base, ver-base, fijar-proyectos y `ayudantes-claves.js`: `cabeceras.js`, `siaHeaders(tokens, powerKey)`, las cabeceras con las que una base decide qué deja ver, cada una solo si tiene valor.

Lo usan ver-base, fijar-proyectos, permisos-en-la-base y `ayudantes-plan.js`: `perms.js`, `permsFromRow(fila)`, lo que abre una clave a partir de su fila, o `null` si no la hay, y `cleanPerms(perms)`, solo los permisos conocidos, como sí o no.

Lo usan listar-skills, ver-skill, publicar-skill, borrar-skill y sincronizar-skills: `resultado.js`, `resultado(consulta)`, los datos de una consulta a la base, o el error con estado que da su motivo.

Lo usan ver-borrador, guardar-borrador, borrar-borrador, ver-skill y borrar-skill: `id-de-skill.js`, `idDeSkill(parte)`, el id de una skill a partir de su parte de la ruta, descodificada, o `null` si no tiene su forma o no se puede descodificar.

Lo usan las tres features de la base asignada:

- `base-asignada.js`: `crearBaseAsignada(alCambiar)` → `{ actual, cambiarA, olvidar }`, la base en uso de este bridge, solo en memoria. `cambiarA` solo avisa si la base cambia; `olvidar` la deja vacía y avisa siempre.
- `cargar-asignada.js`: `cargarAsignada(platform, baseAsignada, jwt)`, que lee lo asignado (`platform_my_knowledge`) y lo convierte en la base (`ayudantes-asignada.js`: id `p-<id>`, nombre, dirección, clave publicable, tokens y clave de poder). Valida lo que llega de la instancia: solo vale una lista, y de ella las filas con un id de base uuid, un nombre de 1 a 60 caracteres sin caracteres de control, una dirección `https://` sin ruta ni usuario y una clave publicable `sb_publishable_` de 16 a 200 caracteres; si no queda ninguna, no hay base. De los tokens quedan los que tienen su forma (8 a 200 caracteres visibles, sin comas), una vez cada uno; una clave de poder que no sea de caracteres visibles sin comas, de 1 a 1000, queda vacía.
- `con-sesion.js`: `conSesion(autenticacion, tarea)` → `(token)`, que hace la tarea con la sesión de ese token, si la hay, y deja en el registro del bridge lo que falle.

Lo usan las tres features de claves de poder:

- `cola.js`: `enCola(tarea)`, que pone en fila todo lo que toca claves para que nunca se crucen dos (crearían dos claves para la misma persona). Una tarea que falla no para a las siguientes.
- `lecturas.js`: `leerConexiones(platform, jwt)`, cómo abrir cada base con la clave del dueño (`platform_base_access`), y `clavesPorBase(filas)`, las claves guardadas de una persona por base.
- `aplicar-plan.js`: `aplicarPlan(platform, jwt, persona, conexiones, actuales)`, que deja la clave de una persona como piden sus vistas y su acceso, con lo que hace cada paso en `ayudantes-plan.js`, y devuelve los problemas.
- `claves-de-la-base.js`: crear, cambiar y quitar una clave en la tabla `power_keys` de la base, con la clave del dueño (`ayudantes-claves.js`: abrir la tabla y convertir un rechazo de la base en su motivo).
- `problemas.js`: `problemasDe(pasos)`, que hace los pasos uno a uno y junta el motivo de los que fallan.
- `constantes.js`: los permisos de una clave (`PERMISOS` y `TODOS_LOS_PERMISOS`), las vistas que son un permiso en la base (`lab` y `links`), el prefijo de las claves de SIA (`SIA · `), el aviso de que la clave no abre la Administración (`NO_ABRE_LA_ADMINISTRACION`, de las tres de proyectos), el de que no deja editar enlaces (`NO_EDITA_ENLACES`, de crear, editar y borrar enlace), el de sin Laboratorio (`SIN_LABORATORIO`, de las cuatro de borradores, listar visibilidades y publicar y borrar una skill), la forma del id de una skill (`ID_DE_SKILL`, de `id-de-skill.js`, listar borradores, publicar una skill y bajarlas) y su aviso (`ID_NO_VALIDO`, de ver, guardar y borrar borrador y de ver, publicar y borrar una skill), y las formas con las que se valida lo asignado: el nombre de la base, su dirección, su clave publicable, los tokens y la clave de poder (`NOMBRE_DE_BASE`, `URL_DE_BASE`, `CLAVE_PUBLICABLE`, `TOKEN_DE_GRUPO` y `CLAVE_DE_PODER`).

En `pruebas/` están sus propias pruebas (la cola, las claves de la base, la base en uso, cargar lo asignado, con su validación, la huella, el id de una skill, el resultado de una consulta, las cabeceras y los permisos de una clave), los mutantes de las cinco últimas (`mutantes.js`) y lo que comparten las de las features:

- La instancia falsa (`plataformaFalsa`): da las personas, la base y su acceso y lo asignado a quien llama, guarda las claves de cada persona, anota cada llamada y falla donde se le pida. La usan las tres de claves, ver-base, fijar-proyectos y las tres de la base asignada.
- Para las tres de la base asignada: las sesiones falsas de acceso (`autenticacionFalsa`) y lo que el bridge deja en su registro (`avisosDelRegistro`).
- La tabla `power_keys` falsa de la base, que solo responde con la clave del dueño (`baseDeClavesFalsa`) o lo rechaza todo (`baseQueRechaza`), para las tres de claves.
- Para los e2e de cargar y recargar la base asignada y los de publicar, refrescar, borrar y bajar skills: esperar a que algo pase en el bridge (`esperarA`).
- Para las cuatro de borradores, borrar-skill, sincronizar-skills y catalogo-de-skills: una carpeta temporal que se borra al acabar la prueba (`carpetaTemporal`); y para las de borradores y borrar-skill, un borrador ya guardado en ella (`ponerBorrador`).
- Para las de la Administración, las de enlaces, las seis de skills con ruta, las de borradores y listar-proyectos-visibles: servir la ruta con el contexto que da el router (`servirConContexto`); y para las tres de proyectos, las de enlaces, las seis de skills con ruta menos refrescar-skills, sincronizar-skills y proyectos-visibles, la base de tablas falsa (`baseDeTablasFalsa`), con el PostgREST falso del compartido global y un cliente de supabase-js de verdad, que puede rechazar lo que se le pida.
- Las constantes: la gestora y la base de los e2e (`GESTORA` y `BASE_E2E`), el proyecto de esa base (`PROYECTO_1`), las personas, conexiones y permisos de prueba, y lo asignado, las sesiones y la base que resulta; para la Administración, quien la tiene en los e2e (`ADMINISTRADORA`), la clave del dueño (`CLAVE_DEL_DUENO`), lo que abre (`ABRE_TODO`), una clave sin Administración (`SIN_ADMINISTRACION_EN_LA_CLAVE`) y su aviso (`NO_ABRE`); para los enlaces, los proyectos visibles y los enlaces de prueba (`VISIBLES` y `ENLACES`), una clave que no deja editarlos (`SOLO_LECTURA`) y su aviso (`NO_EDITA`), y quien los usa en los e2e con su base (`QUIEN_ENLAZA` y `BASE_CON_ENLACES`); para el Laboratorio (borradores y skills), una clave que solo lo abre (`SOLO_LAB`), su aviso y el de id inválido (`NO_LABORATORIO` e `ID_MAL`), un borrador de prueba (`BORRADOR`), ids de skill que valen en el límite y que no valen (`IDS_DE_SKILL_EN_EL_LIMITE` e `IDS_DE_SKILL_NO_VALIDOS`) quien lo usa en los e2e (`QUIEN_PRUEBA_SKILLS`) y la base de los e2e de borradores (`BASE_DEL_LABORATORIO`); para las skills, las de prueba (`SKILLS`), la base de los e2e que las tiene con sus ficheros y proyectos (`BASE_CON_SKILLS`), la base de quien llama en las unitarias (`BASE_DE_QUIEN_LLAMA`) y la huella de su proyecto (`HUELLA_SGA`). También están los datos de las pruebas de validación de lo asignado: respuestas que no dan base (`RESPUESTAS_SIN_BASE`), filas justo en el límite (`FILAS_EN_EL_LIMITE`), tokens mezclados y los que quedan (`TOKENS_MEZCLADOS` y `TOKENS_QUE_QUEDAN`) y claves de poder con la que queda (`CLAVES_DE_PODER`).

El resto de ayudantes de prueba son del compartido global, en [server/shared/pruebas](../shared/pruebas/).

## Quién puede qué

Las dos rutas piden sesión y la vista Personas (people), que aplica el router ([vista-exigida](../acceso/vista-exigida/)). Las claves de poder se tocan con el JWT de quien actúa, y la base de la instancia solo deja leer el acceso a la base y las claves guardadas a quien tiene Personas. En la base de conocimiento, solo la clave del dueño gestiona `power_keys`. La base asignada se carga para cualquiera con sesión, con su propio JWT: la instancia solo le da lo suyo. Los proyectos que se ven (`/api/access/projects`) los pide cualquiera con sesión. Las rutas de `/api/admin` piden la vista Administración (admin), salvo `/check`, que solo pide sesión; las de proyectos además piden que la clave de poder de quien llama abra la Administración de la base, y la base vuelve a comprobarlo. Los enlaces piden la vista Enlaces (links) para leerlos, y para crearlos, cambiarlos o borrarlos, además, que la clave de poder de quien llama deje editarlos; solo se tocan los de los proyectos que ve. Los borradores piden la vista Laboratorio (lab) y que la clave de poder de quien llama abra el Laboratorio. Las skills publicadas las lee cualquiera con sesión, hasta donde deja la base; listar las visibilidades, publicar y borrar piden además la vista Laboratorio y que la clave abra el Laboratorio, y una común solo la toca el dueño. A la copia de este equipo solo bajan las comunes y las de los proyectos de quien usa la base. Los tokens de los proyectos no salen del bridge: fuera van sus huellas.

## Datos

Es dueño de las claves de poder de cada persona: la base de conocimiento las guarda en su tabla `power_keys` y la instancia guarda cuál es la de cada persona (`platform_person_keys` y `platform_set_person_key`). Lee de la base de la instancia la base de conocimiento y su acceso (`platform_list_bases`, `platform_base_access`) y guarda lo asignado a cada persona (`platform_set_knowledge`); de la base de conocimiento lee sus proyectos (la tabla `access_groups`) con la clave del dueño. De acceso lee las personas del equipo (`platform_list_users`). También es dueño de la base en uso de este bridge, que guarda solo en memoria, y lee lo asignado a quien inicia sesión (`platform_my_knowledge`). En la base de conocimiento es dueño de los proyectos: los lee, crea y borra (`projects`, `contexts` y `context_entries`) con su token de acceso (`access_groups` y `access_grants`); de los enlaces rápidos de cada proyecto (`project_links`) y de las skills publicadas (`skills` y `skill_files`). De las skills publicadas guarda además una copia en este equipo, en la carpeta de cada base (`bases/<id>/skills` del workspace), que se rehace entera cada vez que se bajan, y, solo en memoria, cuándo se bajaron las de cada base. Los borradores del Laboratorio no van a ninguna base: son carpetas en el workspace de este equipo (`lab-drafts/<id>`), una por borrador, con sus ficheros.

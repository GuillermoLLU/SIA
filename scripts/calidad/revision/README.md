# revision

Arranca SIA con el código del árbol para revisarlo en vivo en un navegador, todo por un solo puerto. Compila la web y la sirve en ese puerto, y por él reenvía la API (`/api`) y el socket de los chats a un bridge propio, con un HOME temporal, en dos puertos libres internos. La base de la instancia es falsa y trae dos cuentas, con claves aleatorias nuevas en cada arranque:

- `elena@sia.test`, con todas las vistas.
- `luis@sia.test`, con la contraseña por elegir.

La base falsa da el perfil de cada cuenta, deja entrar solo con su clave, renueva la sesión, cambia la contraseña (y quita la marca de elegirla) y cierra la sesión. Para Equipo da las dos personas con su rol (Elena, Administrador; Luis, personalizado) y los roles de serie, Administrador y Agente, con cuánta gente los tiene. Guarda los roles que se crean, cambian o borran mientras corre, y rechaza como la real un nombre repetido, un rol que no existe, cambiar Administrador y borrar los de serie. También da de alta (con la contraseña por elegir y, sin rol, Agente), cambia el nombre, el rol, las vistas, la regla, el acceso y la contraseña, y borra a las personas; como la real, rechaza un email repetido, a quien no existe, tocarse a uno mismo el rol, las vistas, la regla o el acceso, y borrarse. Para Issues y Backlog, el bridge tiene en su workspace una foto de diecisiete issues con fechas de hoy hacia atrás: todas con una categorización de producto de prueba y de tipo incidencia salvo una petición de Elena (para ver las categorías de cierre de petición); cuatro libres, de SGA y de SISU; siete de Elena, una En curso con las notas del método, que Marta le traspasó con su motivo (para la marca «Traspasada» y su caja), otra resuelta hoy, otra pendiente del proveedor con su Jira abierto (para Reclamar respuesta) y cuatro más, en curso y pendientes, de SGA y de SISU (para Traspasar varias), y tres de Marta, alguien del equipo sin cuenta, una pendiente de un Jira que el Jira de prueba da por resuelto y otra pendiente del proveedor con su Jira abierto (para Reasignar desde Seguimiento · Equipo), y tres con su asignado en Remedy y sin coger en SIA: dos de JAVIER VARELA GONZALEZ, una en curso y otra pendiente del proveedor, y una resuelta de JAVIER VARELA PRIETO (para el indicador de Remedy al dar de alta en Equipo, con uno y con varios que coinciden). La base falsa lleva lo que pasa con ellas mientras corre: lo cogido, los movimientos (y, para cada persona, lo que cogió, devolvió, recibió o entregó), lo traspasado a cada una, las notas (las privadas, solo para quien las escribe) y las reglas de priorización, que empiezan con la básica de serie, como la que siembra la base real. Coger la siguiente se queda con la primera libre; devolver y traspasar, solo con la propia; editar una nota, solo la propia; y no deja repetir el nombre de una regla, cambiar una que no existe ni borrar la básica. El equipo de Issues es quien tiene esa vista, más Marta y Paula, dos personas del equipo sin cuenta: Marta conoce SGA y SISU, y Paula solo SGA (para ver cómo Traspasar varias apaga las de SISU); quien tiene cuenta, los dos. Hay una base de conocimiento, «Base de revisión», que es la que la instancia asigna a quien entra: con la clave del dueño si tiene la vista Administración (Elena) y sin clave si no, y con los proyectos que tenga asignados (Elena empieza con SGA y SISU). La propia base da su estado (la clave del dueño lo abre todo) y guarda sus tablas mientras corre, con el PostgREST falso del compartido global del bridge (`server/shared/pruebas/postgrest-falso.js`): empieza con dos proyectos, SGA y SISU, cada uno con su token, su acceso, su contexto, alguna entrada y un enlace, y deja listarlos, crearlos y borrarlos en Administración, asignarlos en Equipo, crear, cambiar y borrar enlaces y crear claves de poder. Como el bridge habla con la base en uso por su propio agente de undici, el de su copia en `server/`, la base falsa hace que todos sus agentes pasen por ella: nada sale a la red. El nombre interno de la VPN de `sia-instance.json` resuelve a una dirección privada, así que la S da el equipo por listo. El bridge solo puede salir a esta máquina.

El Copilot de la revisión es falso (`copilot-falso.js`, al principio del `PATH` del bridge), y nada llega a GitHub ni toca la cuenta de Copilot de este equipo. Va como orden para macOS y Linux (`copilot`) y para Windows (`copilot.cmd`, sin probar en un Windows real). Empieza sin sesión, para poder revisar Configuración → Proveedores IA y el chat sin ella:

- **Iniciar sesión** da el código `REVI-SION` y una dirección que no existe; a los 3 s la deja iniciada, como si se hubiera puesto el código en GitHub, con el usuario `revision`. Cancelar antes la deja sin sesión. Lo marca un fichero en el HOME temporal de la revisión (`copilot-de-la-revision.sesion`).
- **Cerrar sesión** quita esa marca.
- **Con sesión, a cada mensaje del chat le contesta con un guion fijo** (`ayudantes-guion.js`), para poder revisar la conversación: una herramienta, un texto, un bloque de dos herramientas (una falla) y una pregunta con dos opciones. Al contestarla, la da por contestada con lo elegido y acaba con un texto. Detener acaba la vuelta. Cada mensaje es una vuelta nueva, con sus propios ids.

- **En modo de una sola respuesta** (`-s`, la categoría de cierre que propone la IA en Resolver) contesta con la primera categoría de la lista que se le pasa y una frase de prueba (`propuestaDe`, en `ayudantes-guion.js`); sin lista, NINGUNA.

Cómo habla con el bridge está en `ayudantes-copilot.js`: por tramas (`--headless`, la cuenta y los chats) o por líneas (`--acp`, cerrar la sesión).

## Cómo se invoca

```bash
npm run revision -- <puerto>
```

El puerto va de 1024 a 65535; sin él, o con otro valor, dice el uso y sale con 2. Si el puerto está ocupado, dice el motivo, para el bridge, borra lo temporal y sale con 2. Al arrancar escribe la URL (`http://localhost:<puerto>/?ws=<puerto>&api=<puerto>`) con la rama del árbol y las dos cuentas. Con Ctrl+C, SIGTERM o la línea `salir` en su entrada estándar para el bridge, cierra la web, borra lo temporal y sale con 0. `salir` sirve en todos los sistemas: en Windows no hay señales y un programa que la lance no puede cerrarla bien de otra forma; si la entrada llega cerrada o vacía, no pasa nada: el servidor de la web de Vite se cerraría al acabarse la entrada, y la revisión le quita ese cierre al arrancarla. Si muere de golpe, el bridge sale solo: lo lanza con un canal IPC y sale cuando ese canal se corta.

## De qué depende

- El bridge (`server/index.js`) y la web (`web/`, compilada con su Vite).
- `undici` (`MockAgent`) para la base falsa, que se carga en el proceso del bridge con `--import`.
- El PostgREST falso del compartido global del bridge (`server/shared/pruebas/postgrest-falso.js`) para las tablas de la base de conocimiento.

El guion del Copilot falso lleva unitarias y mutantes (`pruebas/guion.test.js`); cómo atiende al bridge, unitarias (`pruebas/copilot.test.js`), y lanzado como proceso, su e2e (`pruebas/copilot.e2e.js`): entrar, chatear hasta contestar la pregunta y salir.

## Datos

No guarda nada: el HOME del bridge (con la foto de las issues y su Jira de prueba, `ayudantes-foto.js`) y la web compilada van a carpetas temporales que se borran al salir. Lo de las issues de la base falsa está en `ayudantes-incidencias.js`, con quién responde a cada función en `constantes-incidencias.js` y cada respuesta en `ayudantes-manejadores.js`.

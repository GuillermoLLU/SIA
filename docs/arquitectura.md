# Cómo está montada SIA

Tres piezas de código y dos bases por instancia. El detalle de cada vista y
cada decisión está en el RAG del equipo (contexto «SIA»); aquí, el mapa.

## Las piezas

```
web/        la interfaz (Vite)                   ──┐
server/     el bridge local (API + chats)          ├─ una máquina por persona
mcp/        el servidor MCP `knowledge` (el RAG)  ──┘
            ↕
Supabase    base de la instancia  +  base de conocimiento   (una pareja por cliente)
```

### `web/` — la interfaz

Vite, puerto **5220** en desarrollo. `src/main.js` solo arranca
(descubrir el bridge, la sesión, montar las vistas); cada funcionalidad vive
en su carpeta de `src/` con su dominio puro probado (`*.test.js` al lado), su
API y su vista:

| Carpeta | Qué es |
|---|---|
| `navegacion/` | Dominio navegacion, en VSA + dominio: el armazón de la web. Encontrar el bridge (`encontrar-el-bridge`), el arranque por fases (`arrancar`), la barra de arriba con arrastrar la inicial para bloquear (`barra-de-arriba`), el dock (`dock`), qué vista se ve y volver desde el Chat (`cambiar-de-vista`) y lo que abre la base con la clave de quien ha entrado (`releer-permisos`), con su compartido (qué vistas tiene cada persona, a dónde lleva el dock y con qué vista se abre). Ver su [README](../web/src/navegacion/README.md) |
| `metrics/` | Métricas: reglas (`rules.js`) y cálculo por pestaña en módulos puros; Calidad, la única pestaña que queda en `metrics/tabs/`, con las herramientas comunes de las pestañas; Equipo soporte, su pestaña con periodo propio, en `metrics/equipo/`; Construir SQL, Cargar CSV, Eliminar histórico, Actualizar, la ventana de la primera carga, Exportar PDF, las pestañas Módulos y focos, Pendiente de cliente, Análisis tiempos, Uso de la IA, Resolución, SLAs, Resumen, Backlog, Entrantes, Escalados, Turnos y Rendimiento equipos y la comparación de periodos ya están en `metricas/`, y `metrics/` las recibe de la composición |
| `configuracion/` | Dominio configuracion, en VSA + dominio: la ventana de Configuración con sus cajas, su cabecera y la versión (`ventana-de-configuracion`), el sandbox (`usar-el-sandbox`), el acceso a Jira (`conectar-jira`) y a Remedy (`conectar-remedy`), el usuario de Snowflake (`conectar-snowflake`) y las claves de GitHub (`claves-de-github`). Lo demás que vive en Configuración es de sus dominios y cuelga de la ventana. Ver su [README](../web/src/configuracion/README.md) |
| `apariencia/` | Dominio apariencia, en VSA + dominio: los dos temas, claro y oscuro. Cambiar de tema con el botón de Configuración (`cambiar-de-tema`), pintar el tema guardado en las pantallas de arranque (`pintar-el-tema-guardado`) y los colores del claro para imprimir (`colores-para-imprimir`), con su compartido (las variables CSS de unos colores). Ver su [README](../web/src/apariencia/README.md) |
| `acceso/` | Dominio acceso, ya en VSA + dominio: iniciar sesión, elegir la contraseña, cerrar sesión, el candado, Equipo y los roles (`iniciar-sesion`, `elegir-contrasena`, `cerrar-sesion`, `bloquear`, `cambiar-pin`, `desbloquear`, `gestionar-personas`, `gestionar-roles`); ver su [README](../web/src/acceso/README.md) |
| `conocimiento/` | Dominio conocimiento, en VSA + dominio: la Administración de los proyectos de la base (`administrar-proyectos`) y los enlaces rápidos, la columna Enlaces de Configuración con su editor (`gestionar-enlaces`), el Laboratorio, el catálogo de skills y su editor (`laboratorio`), y la paleta de skills, ⌘K (`paleta-de-skills`); ver su [README](../web/src/conocimiento/README.md) |
| `asistente/` | Dominio asistente, en VSA + dominio: la cuenta de Copilot, Configuración → Proveedores IA (`cuenta-de-copilot`); el Chat (`chat`), con su portada (`portada`), cada chat en esta ventana (`panel-de-chat`) y la lista siempre al día (`seguir-los-chats`); el chat de una issue (`chat-de-issue`); la conexión de los dos con el bridge (`hablar-con-el-chat`); la conversación de un chat (`conversacion`) con sus piezas: lo dicho, con su Markdown y las herramientas plegadas (`hilo`), lo que Copilot hace ahora (`en-directo`), las tarjetas de pregunta y plan (`contestar-a-copilot`) y la de «sin sesión» (`sin-sesion`), la caja (`caja-de-escribir`) y cómo se esconde (`esconder-la-caja`), el modelo y el esfuerzo (`elegir-modelo`) y la búsqueda (`buscar-en-la-conversacion`); y los adjuntos, que van con el mensaje como su ruta (`adjuntar`); ver su [README](../web/src/asistente/README.md) |
| `incidencias/` | Dominio incidencias, en VSA + dominio: Configuración → Priorización: las reglas de priorización (`gestionar-reglas`), Resolver, con la categoría de cierre (`resolver-issue`), Escalar (`escalar-issue`), Dividir (`dividir-issue`), la Llamada al centro (`registrar-llamada`), Contactar con el centro (`contactar-centro`), Reclamar respuesta (`reclamar-respuesta`), Traspasar (`traspasar-issue`), Reasignar el escalado de otro (`reasignar-escalado`), la Llamada de un centro (`atender-llamada`) la barra de escribir una nota en Seguimiento (`escribir-nota`) editar la nota propia (`editar-nota`), la conversación de Seguimiento (`ver-seguimiento`), Devolver a la cola (`devolver-a-la-cola`), Coger la siguiente (`coger-siguiente`), Cargar la foto (`cargar-foto`), Mirar los Jira (`mirar-los-jira`), Seguir los escalados (`seguir-escalados`), los Datos de la issue (`datos-de-la-issue`), su Detalle (`detalle-de-la-issue`), sus Relacionadas (`ver-relacionadas`), sus acciones (`acciones-de-la-issue`), la pantalla de trabajo de una issue (`pantalla-de-trabajo`), abrir una issue (`abrir-la-issue`), las ventanas de sus acciones (`abrir-las-acciones`), el Backlog, con su lista (`ver-backlog`), el panel de una de sus issues (`ver-issue-del-backlog`) y asignarla (`asignar-issue`), las cifras de la mesa (`ver-mis-cifras`), sus columnas En curso (`ver-en-curso`) y Resueltas recientes (`ver-resueltas`), su histórico semanal (`ver-mi-historico`), su tarjeta Hoy (`ver-mi-dia`) la caja de la marca Traspasada (`ver-el-traspaso`) y el panel de la mesa (`ver-la-mesa`), que la composición monta en el panel de Issues, y su compartido (`compartido`). Ver su [README](../web/src/incidencias/README.md) |
| `metricas/` | Dominio métricas, en VSA + dominio; de momento, del menú de los tres puntos, la ventana «Construir la consulta de un periodo» (`construir-sql`), Cargar un CSV de Remedy con su avance (`cargar-csv`) y Eliminar el histórico con su avance (`borrar-historico`), Actualizar y generar informe con la comprobación de la red y su avance (`actualizar-metricas`) la ventana de la primera carga con su periodo (`primera-carga`) y la vista previa de Exportar PDF (`exportar-pdf`), y las pestañas Módulos y focos (`ver-modulos`), Pendiente de cliente (`ver-pendiente-de-cliente`), Análisis tiempos (`ver-tiempos`), Uso de la IA (`ver-uso-de-la-ia`), Resolución (`ver-resolucion`), SLAs (`ver-slas`), Resumen (`ver-resumen`), Backlog (`ver-backlog`), Entrantes (`ver-entrantes`), Escalados (`ver-escalados`), Turnos (`ver-turnos`) y Rendimiento equipos (`ver-rendimiento`), y la comparación de periodos (`comparar-periodos`), que la composición pasa a la vista de Métricas, aún en `metrics/`, y su compartido (`compartido`: el marco de las ventanas, la capa de avance y, del núcleo de Métricas, lo que ya ha subido: los formatos, el periodo, la sábana, «claramente peor» con sus umbrales, lo de cada lado por persona y comparando, las empresas, las notas de las tablas, las filas por prioridad, por tarjeta y por mes y lo que más tiene, la tabla de comparar, la mezcla comparada, la fila de selectores de una tarjeta, la barra de tramos, la corona sin incidencias, lo que no tiene clave, lo que se mira ensanchado, la parte de unas filas, la tabla, la cabecera de un bloque, el tono de una celda, el MTTR, la IA, el selector de SISU y SGA, el título de una sección y las marcas y reglas que comparten, que `metrics/` importa de ahí). Ver su [README](../web/src/metricas/README.md) |
| `ui/` | Lo común: `api.js` (el único cliente HTTP), no repetir una acción en curso (`sin-repetir.js`), no contar el clic de más de un doble clic (`doble-clic.js`), diálogos (`dialog.js`, uno detrás de otro: con uno abierto, el siguiente espera a que se responda), toast, html, tiempo, el selector (`picker.js`), las piezas de los asistentes por pasos (`wizard.js`: cómo entra un paso, la barra que solo lleva a lo ya alcanzado, el aviso de lo que falta y el cierre por fases), la entrada en cascada de una vista (`enter.js`) y el aviso de lo que falta para la red del cliente (`net-warning.js`, `net-warning-view.js`: certificados y VPN; lo usan el inicio de sesión y Métricas); y los ayudantes de prueba de la web, en `ui/pruebas/` |

### `server/` — el bridge local

Un proceso Node por persona: sirve la API HTTP, abre los chats por WebSocket
(Copilot, por el protocolo de su SDK) y habla con las dos bases. `index.js`
solo monta las piezas (`startBridge()`, nada ocurre al importar) y `router.js`
las encamina por capas: cortafuegos, web y ping, sesión y vista exigida, y
las rutas de cada slice. `ayudantes-composicion.js` da con la ruta de Issues
y del Backlog por su forma, con sus pruebas en `pruebas/`.

| Carpeta | Qué es |
|---|---|
| `metricas/` | Dominio métricas, en VSA + dominio: ver las métricas, comprobar que Snowflake responde, el avance de la carga, actualizar desde Snowflake (con el SSO de cada persona y los tickets de Jira), cargar un CSV, cancelar la carga, borrar el histórico y construir el SQL; todo en un repositorio SQLite local con `node:sqlite`, `incidencias.sqlite`, y su copia calculada, que no salen del equipo; ver su [README](../server/metricas/README.md) |
| `acceso/` | Dominio acceso, ya en VSA + dominio: las sesiones y sus rutas (la sesión guardada, entrar, comprobar el equipo, elegir la contraseña y cerrar sesión), la sesión y la vista que exige cada ruta, las personas (listar, dar de alta, editar y borrar), los roles (listar, crear, editar y borrar) y las reglas para elegir, y el candado: sus rutas, su estado y el 423 de la API con el candado echado; ver su [README](../server/acceso/README.md) |
| `conocimiento/` | Dominio conocimiento, en VSA + dominio: abrir la base de conocimiento, su estado, sus permisos y los proyectos que se ven, ver la de la instancia, asignar y fijar los proyectos de cada persona, poner al día, quitar y revisar su clave de poder, la base asignada a quien inicia sesión, la que usa el bridge, la Administración de sus proyectos (listar, crear y borrar), los enlaces rápidos (listar, crear, editar y borrar) y el Laboratorio: las skills publicadas (listar sus visibilidades, listar, ver, publicar, refrescar y borrar, bajarlas a este equipo y el catálogo de la paleta) y sus borradores (listar, ver, guardar y borrar); ver su [README](../server/conocimiento/README.md) |
| `asistente/` | Dominio asistente, en VSA + dominio: los adjuntos de los chats (subir y ver) y la cuenta de Copilot (verla y lo gastado, entrar por código de dispositivo, cómo va, cancelarlo y salir, hablando con su CLI) y cómo se lanza Copilot en un chat: dónde está su CLI, qué se ejecuta, su servidor MCP, la clave de GitHub de los repos aparte de su cuenta y la carpeta en la que corre, en el rincón de su base; y la conversación de un chat, por el protocolo del SDK de Copilot (arrancarlo, contar lo que dice, seguir su turno, sus preguntas, sus permisos, enviar, decir, parar, contestar, cambiar de modelo y la tarjeta de «sin sesión»); y el socket de los chats: quién entra por él (desde esta máquina, con sesión y con la vista Chat o, el de una issue, Issues), la lista de todos, abrirlos, reengancharse y cerrarlos; ver su [README](../server/asistente/README.md) |
| `incidencias/` | Dominio incidencias, en VSA + dominio: la foto de las issues (leída de Remedy, el de la persona o el falso del Sandbox, cada 5 minutos o, sin él, cargada del CSV), la mesa de cada persona (con lo medido en SIA y los escalados del equipo, con el vigía que mira sus Jira cada media hora, en el Jira de la persona o el falso del Sandbox y, sin ninguno, en uno de prueba), los compañeros, buscar por número, coger la siguiente, ver una issue y su seguimiento, devolverla, pasarla a la mesa de uno, traspasarla, sus notas (con Remedy, coger una issue la pasa a su nombre allí y las notas internas y públicas se escriben también como notas de trabajo, y la de situación inicial la pasa a En curso), Resolver (abrirlo, confirmarlo, que con Remedy la deja Resuelta allí con la nota [RESOLUCION] y el mensaje de resolución al centro como nota pública, y su borrador con imágenes) y Escalar (abrirlo, confirmarlo y su borrador), que cuentan las notas del método de Remedy y las escritas en SIA, en la BBDD local de borradores, y el Backlog (la cola del equipo, a quién asignar, una issue, asignarla y las reglas de priorización: listarlas, crearlas, editarlas y borrarlas); ver su [README](../server/incidencias/README.md) |
| `configuracion/` | Dominio configuracion, en VSA + dominio: ver y guardar la configuración personal (`ver-configuracion` y `guardar-configuracion`, `GET` y `PUT /api/config`) y probar la conexión con Remedy (`probar-remedy`, `POST /api/config/remedy/check`). Ver su [README](../server/configuracion/README.md) |
| `actualizaciones/` | Dominio actualizaciones, en VSA + dominio: si hay una versión más nueva publicada (`comprobar-version`, `GET /api/version`). Ver su [README](../server/actualizaciones/README.md) |
| `shared/` | Lo común: HTTP, el error con su estado, CSV, ids, puertos, el valor de una cabecera, el troceo de entradas de Remedy, la clave de Jira de un texto, los certificados del sistema, la ficha de una skill, la VPN del cliente y el error de lo que falta para su red (`client-network.js`), el cliente de la base de la instancia (`platform-client.js`) y su configuración, `sia-instance.json` (`instance-config.js`), y el fichero de configuración personal, `~/.sia/config.json` (`personal-store.js`), con lo que leen de él los dominios (`personal-config.js`) |
| `remedy/` | El cliente de la API REST de Remedy (Helix): entrar, buscar (solo con los campos que se piden), cambiar una incidencia, añadirle una nota de trabajo y relacionarla. Habla con el Remedy de las credenciales de la persona o, con el sandbox encendido, con el Remedy falso |
| `entorno-falso/` | El sandbox: un Remedy falso y un Jira falso en esta máquina (`npm run sandbox`, solo 127.0.0.1), con las incidencias de una foto, de Power BI o de prueba, y los tickets copiados del Jira real; se comportan como los reales, también en los permisos de cada persona. No va en la app empaquetada |

Cosas que conviene saber:

- Copilot corre en su modo programable (`copilot --headless --stdio`, el
  protocolo de su SDK oficial): el MCP de conocimiento se le pasa al crear la
  sesión y la web pinta la conversación. Su cuenta es la de Proveedores IA y
  nunca ve la clave de GitHub de los repos (Copilot toma como suya cualquier
  `GH_TOKEN` de su entorno): esa clave solo llega al shell de los comandos que
  ejecuta, por `BASH_ENV` (en Windows no hay equivalente).
- Los puertos se eligen solos (pares 57413/57414 → 58527/58528 →
  59641/59642; `SIA_PORT` fuerza uno). Si en un par ya hay un SIA de la misma
  versión, se adopta.
- El bridge solo escucha en esta máquina (`127.0.0.1`) y rechaza lo que llega
  con cabeceras de proxy. No sirve la web: llega por `file://` o por Vite.
- Variable de entorno solo para desarrollo: `SIA_WORKSPACE`.

### `mcp/` — el servidor MCP `knowledge`

El RAG que usan los chats (`search_knowledge`, `ingest_knowledge`,
`list_contexts`, `list_entries`, `delete_entry`): embeddings en local (Xenova
multilingual-e5-small, 384 dims) y búsqueda `match_chunks` en la base
conectada. La conexión le llega del bridge por entorno en cada chat. La
primera búsqueda descarga el modelo (~120 MB) una única vez. `index.js` es la
composición y cada herramienta es una feature del dominio conocimiento; ver su
[README](../mcp/conocimiento/README.md).

### `workspace/`

El directorio de trabajo de las sesiones (en la app, dentro de su carpeta de
datos; en dev, `~/.sia/workspace`). La base tiene su rincón en `bases/<id>/`
(sus skills sincronizadas y los directorios de modo con su `AGENTS.md`, que
instruye consultar el conocimiento antes de responder). De
aquí solo va al repositorio `workspace/modes/{auto,demand}/`.

## Las dos bases

Cada cliente tiene su propia instancia de SIA: otro cliente es otra instancia
del mismo código.

- **Base de la instancia** (un proyecto Supabase, en `sia-instance.json`):
  personas, roles y qué conocimiento ve cada una. Su SQL es
  `supabase-platform.sql`; sus altas, bajas y contraseñas pasan por la Edge
  Function `supabase/functions/sia-users/`.
- **Base de conocimiento** (otro proyecto Supabase): el RAG, las skills, los
  proyectos y los enlaces. Su SQL es `supabase-schema.sql`
  (`node scripts/conocimiento/sql-de-montaje/sql-de-montaje.js <clave>` lo
  imprime con la clave de dueño y las skills comunes de `skills/common/`). La
  instancia tiene **una sola** y trabaja contra ella todo el mundo.

Cómo se montan y se administran: [instancia.md](instancia.md).

## Quién ve qué

Lo decide **la base**, no la aplicación.

- La base de conocimiento cierra todas sus tablas con Row Level Security: con
  la clave publishable a secas no se ve ni se escribe nada. SIA manda en cada
  petición dos cabeceras, `x-sia-tokens` (los tokens de los proyectos de la
  persona) y `x-sia-power` (su clave de poder), y las políticas las comprueban
  contra `access_grants` y `power_keys`. Da igual con qué cliente se use la
  clave publishable: Postgres aplica las mismas reglas.
- Los **proyectos** de cada persona se eligen en su ficha de Personas; por
  dentro cada proyecto lleva su propio token (`server/conocimiento/crear-proyecto/`).
- La **clave de poder** de cada persona («SIA · email», en
  `platform.person_keys` y Vault) la crea, ajusta y quita el bridge según sus
  vistas: Laboratorio (crear y editar skills), Administración (proyectos) y
  Enlaces (editar enlaces). Quien tiene Administración usa la del
  dueño (skills comunes incluidas). Nadie reparte claves a mano.
- La clave **secret** del proyecto no entra en SIA: solo la tiene quien
  administra el proyecto en Supabase. Los scripts de mantenimiento
  (`scripts/conocimiento`: `copiar-conocimiento` y `subir-skills-comunes`) la
  reciben por entorno en el momento y no la guardan.
- En SIA, el bridge guarda la sesión de Supabase (el JWT en memoria; el
  refresh token en `~/.sia/config.json` si se marcó «Mantener la sesión») y da
  a la web un token propio. La API y los chats exigen sesión, salvo el ping,
  entrar, comprobar el equipo, cerrar sesión, ver el estado del candado y quitarlo
  con su PIN, la versión y ver un adjunto; y cada ruta de gestión exige su vista (`server/acceso/vista-exigida/`):
  la web esconde lo que no toca y el bridge lo rechaza igual.

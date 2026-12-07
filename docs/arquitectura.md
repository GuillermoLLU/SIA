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
| `app/` | Descubrir el bridge, la navegación (`nav.js`, puro: qué iconos lleva el dock de cada persona, cómo va la barra de arriba, con qué vista se abre y a cuál se vuelve desde el Chat), qué vista se ve (`views.js`), la barra de arriba, el dock y la relectura de permisos (`perms.js`) |
| `auth/` | Inicio de sesión y la sesión en el navegador |
| `chat/` | El chat: su arranque (`start.js`: Copilot, conocimiento autónomo y todo lo accesible), protocolo con el bridge, reconciliación entre dispositivos y adjuntos (`uploads.js`: pegar, arrastrar o elegir; van con el mensaje como su ruta); la conversación (`conversation/`: el hilo con burbujas y Markdown, las herramientas plegadas, las tarjetas de pregunta, plan y «sin sesión», la caja de escribir y la búsqueda) y el menú de modelo y esfuerzo |
| `issues/` | La mesa de issues de cada persona (con el Seguimiento de lo suyo o de los escalados de todo el equipo y su Jira, y con «Llamada de un centro», bajo «Hoy»: buscar cualquier incidencia por su número y dejar nota de la llamada, `incoming.js` e `incoming-view.js`), la pantalla de trabajo de una issue (Resolver y Escalar a la vista y el resto en «Otras acciones», entre ellas «Contactar con el centro», que deja una nota pública, y, solo en una crítica, «Abrir WAR-ROOM», que de momento solo lo avisa, y «Dividir la issue» cuando trae dos problemas, `split.js`: en una ventana grande, la original y la nueva con sus mismos datos y lo que dice el centro repartido; de momento, «Actualizar y generar» también solo lo avisa; con su chat, o Reclamar respuesta y Traspasar si espera a un tercero), su Seguimiento (`notes.js`, `notes-html.js`, `notes-view.js` y `notes-fit.js`: las de Remedy y las del equipo, privadas, internas o públicas y con su etiqueta, en una sola conversación que se pliega nota a nota, salvo la de una frase que cabe en su línea, con los movimientos y las llamadas al centro como hitos), Resolver (`resolve-view.js`; sin categoría de cierre: la categorización es la de la incidencia) y Escalar (`escalate-view.js`, con su dominio en `escalate.js` y el catálogo de prueba en `escalate-mock.js`), los dos con el editor de fichas de imagen (`tag-editor.js`, que se arrastran con `chip-drag.js`) y la calidad de lo escrito (`quality.js`), Traspasar (`transfer.js`: a un compañero que conozca su origen, que se queda en SIA, o a otro equipo, de momento con equipos de prueba de `transfer-mock.js` y como nota en Seguimiento) y el origen SGA/SISU de cada issue (`origin.js`, el espejo del del bridge) |
| `backlog/` | Backlog: la cola del equipo entera para quien reparte (tarjetas que filtran, orden por regla, buscador, panel lateral con asignar), el editor de reglas de priorización (`rule-editor.js`, chips) en Configuración → Priorización (`rules-view.js`); una vista sobre el dominio de Issues |
| `metrics/` | Métricas: reglas (`rules.js`) y cálculo por pestaña en módulos puros; el HTML de cada pestaña en `metrics/tabs/` |
| `work/` | Equipo soporte: una pestaña de Métricas, sobre su dominio |
| `users/` | Equipo (en Configuración): la lista, la ficha y el alta (`people-view.js`), los roles (`roles-view.js`) y la regla de priorización de cada cual; las reglas, en `people.js` |
| `knowledge/`, `projects/` | Conocimiento asignado y la sección Administración de Configuración |
| `lab/`, `links/`, `skills/` | Laboratorio de skills, Enlaces (la columna de Configuración y su formulario) y la paleta ⌘K |
| `settings/`, `lock/`, `theme/` | Configuración (sus cajas por sección y su cabecera, `head.js`; Proveedores IA, `providers-view.js`: la cuenta de Copilot), candado y temas |
| `ui/` | Lo común: `api.js` (el único cliente HTTP), diálogos, toast, html, tiempo, el selector (`picker.js`), las piezas de los asistentes por pasos (`wizard.js`: cómo entra un paso, la barra que solo lleva a lo ya alcanzado, el aviso de lo que falta y el cierre por fases), la entrada en cascada de una vista (`enter.js`) y el aviso de lo que falta para la red del cliente (`net-warning.js`, `net-warning-view.js`: certificados y VPN; lo usan el inicio de sesión y Métricas) |

### `server/` — el bridge local

Un proceso Node por persona: sirve la API HTTP, abre los chats por WebSocket
(Copilot, por el protocolo de su SDK) y habla con las dos bases. `index.js`
solo monta las piezas (`startBridge()`, nada ocurre al importar) y `router.js`
las encamina por capas: cortafuegos, web y ping, sesión y vista exigida, y
las rutas de cada slice.

| Carpeta | Qué es |
|---|---|
| `platform/` | Cliente de la base de la instancia y `sia-instance.json` |
| `auth/` | Sesiones (en memoria), inicio de sesión, contraseña y qué vista exige cada ruta; la comprobación al pulsar la S (`preflight.js`: certificados del cliente y VPN) |
| `users/`, `knowledge/` | Equipo: personas, roles y reglas; conocimiento asignado, la base en uso en este bridge (`assigned-base.js`) y claves de poder de cada persona |
| `base/` | Cliente de la base de conocimiento, permisos y el esquema SQL |
| `projects/` | Administración: crear y eliminar proyectos |
| `issues/`, `backlog/`, `metrics/` | Issues (la foto sale de Remedy si está configurado, `remedy-source.js`, cada 5 minutos y con cada incidencia convertida en la fila de la consulta, `remedy-rows.js`, y si no, del CSV, `source.js`; al coger una issue, en Remedy pasa a su nombre, aún Asignada, y con la nota [SITUACION INICIAL] pasa a En curso, `take.js`; el histórico de la ficha dice el estado y de quién es en cada paso, `issue.js`; en la pestaña Categorización se escriben en Remedy el título (lo que se añade al resumen tras « - ») y la categorización de producto y operacional, elegida en cascada del catálogo de Remedy y obligatoria en todo nivel con opciones (las operacionales, solo las del tipo del ticket: las de petición, solo en una petición de servicio), `categorization.js` en el bridge y en la web, con lo que significa cada nivel y cada categoría operacional en sus tooltips, `categorization-meanings.js`, sacado del conocimiento; la pestaña Relaciones (en lugar de Relacionadas), con los dos pasos del método, que se hacen con su único botón «Buscar relaciones» (primero la recurrencia y, hecha, los antecedentes, en la misma ventana), enseña la padre y las hijas de Remedy, con el grupo dibujado como un árbol, y «Buscar recurrencia» abre una ventana, con el formato de la de Escalar, que filtra las abiertas del mismo origen por centro (con el nombre de su almacén) y por módulo (por defecto, los del método: en SGA, su centro; en SISU, su módulo) y por palabras clave, con el detalle de cada una dentro de la ventana, y, al relacionar las que se elijan, mira en Remedy sus relaciones de ahora y enseña el plan para confirmarlo: un grupo nuevo (la padre, por defecto, la de mayor prioridad y más antigua; se puede elegir otra) o unirse al grupo que ya tiene alguna; lo confirmado va a Remedy con su nota [RECURRENCIA], que solo deja la pestaña (al relacionar o con «Sin recurrencia»: a mano no se escribe), `recurrence.js`; después vienen los antecedentes: los de su grupo (sus resueltas o cerradas) se registran, y si no los tiene se buscan igual, entre las resueltas y cerradas de Remedy del periodo elegido (hasta 3 meses; la foto solo guarda la última semana), con su nota [ANTECEDENTES], que tampoco se escribe a mano, `background.js`; si alguna incidencia de su grupo ya está escalada (un Jira en su número de proveedor), la pestaña lo enseña, solo si sigue vivo en Jira (los que no se pueden vincular no salen), con su estado y las incidencias que lo llevan (cada una con su detalle de Remedy, dentro de la ventana), «Ver Jira» (el detalle del Jira de Credenciales o del Sandbox: estado, prioridad, equipo, descripción y últimos comentarios) y, solo si sigue vivo en Jira (no en un estado final: terminado, con fecha de resolución, descartado o cancelado; sin poder mirarlo en Jira, tampoco), «Vincular al escalado», siempre disponible en uno vivo, que pide su nota obligatoria, la de análisis (si falta, abre el aviso de notas obligatorias, con el formato del de Escalar, que solo dice que falta; el análisis se hace antes, y puede basarse en la incidencia relacionada), y pone la clave delante en su número de proveedor, la pasa a Pendiente de proveedor y deja la nota [ACTUALIZAR ESCALADO] (con el Sandbox, también un comentario en el Jira), `escalation-link.js`; «Unir a un ticket» de Escalar hace lo mismo con el ticket elegido (también solo vivo: una INC, abierta en Remedy) (de Jira o una INC de Remedy), con el comentario escrito como nota [ACTUALIZAR ESCALADO] y, con el Sandbox, en el Jira; una Resuelta (por la causa raíz) solo cambia su número de proveedor; en SISU, del mismo módulo; con dos selectores, por el otro criterio o por otro centro o módulo), y enlaza la issue en Remedy como hija de la padre, la primera que nació, con su nota [RECURRENCIA], `recurrence.js`; las notas internas y públicas de SIA se escriben también como notas de trabajo de Remedy (las que deja SIA no se escriben a mano: [RECURRENCIA] y [ANTECEDENTES], Relaciones; [ACTUALIZAR ESCALADO], al vincular o unir a un escalado, y [NUEVO ESCALADO], al crearlo en Escalar, que además la pasa a Pendiente de proveedor; al crear y al actualizar un escalado se avisa además al centro con una nota pública en forma de carta («Hola,», el aviso de pendiente, «Gracias y un saludo,» y «Equipo de soporte»; en español si la nota de apertura del centro lo está y, si no, en inglés, `letter.js`), salvo en una Resuelta escalada por la causa raíz, `escalation-link.js` centerNotice; [RESOLUCION], al resolver con Resolver), y las del método cuentan al resolver y al escalar, `notes.js`; cola por criterios `queue.js`, reglas `rules.js`, mesa, estadísticas, Resolver (sin categoría de cierre: la categorización es la de la incidencia, que tiene que estar completa), buscar por número `search.js` y los escalados del equipo `escalations.js`, con el vigía que mira sus Jira cada media hora (y al refrescar; las del Jira resuelto salen las primeras y, en su pantalla, en lugar de reclamar, «Establecer diagnóstico», con el [DIAGNOSTICO] propuesto a partir de lo último que dice el Jira, y «Reabrir escalado», con el motivo: [ACTUALIZAR ESCALADO] en Remedy y, con el Sandbox, el Jira de vuelta a un estado abierto y comentado), `jira-watch.js`, en el Jira de ⚙️ Credenciales → Jira (el real o el falso del entorno de pruebas), con el cliente de Métricas: resuelto si tiene fecha de resolución, descartado si está Discarded o cancelado, `jira-states.js`; sin Jira configurado, uno de prueba, `jira-mock.js`), Backlog (la cola entera, asignar y las reglas de priorización, sobre el dominio de Issues) y Métricas (cada actualización pide a Snowflake, con `snowflake-sdk` y el SSO de cada persona, solo las incidencias de Remedy nuevas o cambiadas desde la última, y las suma a un repositorio SQLite local con `node:sqlite`, `incidencias.sqlite`, que no sale del equipo; de él salen los datos por columnas; el periodo se elige por fechas) |
| `skills/`, `links/`, `uploads/` | Laboratorio y sincronización de skills, enlaces rápidos, adjuntos |
| `config/`, `lock/` | Configuración personal (`~/.sia/config.json`: Jira, Remedy, GitHub) y candado |
| `chats/` | Los chats: el protocolo del SDK de Copilot (`copilot.js`: JSON-RPC por stdio y cada evento convertido en piezas de la conversación), su proceso (`copilot-session.js`), el cableado con quien lo mira (`session.js`: streaming por tandas, lo que lleva dicho, las preguntas) y la tarjeta de «sin sesión» (`auth.js`); las sesiones y el protocolo WebSocket (`bridge.js`, `sessions.js`) y quién entra por él (`ws-auth.js`: desde esta máquina, con sesión y con la vista Chat o, el de una issue, Issues) |
| `providers/` | La cuenta de Copilot (Configuración → Proveedores IA): estado y cupo, login por código de dispositivo y cierre de sesión, hablando con su CLI |
| `launchers/`, `workspace/` | El CLI de Copilot: dónde está y cómo se lanza (`resolve.js`), su MCP por sesión (`mcp.js`) y la clave de GitHub de los repos aparte de su cuenta (`repo-key.js`); los directorios de modo y skills por base |
| `remedy/` | El cliente de Remedy (`client.js`): su API REST de Helix con el usuario y la contraseña de cada persona (⚙️ Configuración → Conexiones → Remedy, donde «Probar» entra y lee una incidencia), el token reutilizado hasta que caduca y los rechazos de Remedy con su texto. Si es el real o el falso lo decide solo la URL |
| `entorno-falso/` | El entorno simulado (#285): un proceso aparte (`npm run entorno-falso`) que levanta a la vez el Remedy falso (`remedy/`, en `127.0.0.1:8008`) y el Jira falso (`jira/`, en `127.0.0.1:8009`), para probar sin acceso a ellos (también `npm run sandbox`). En SIA se usa con el **Sandbox** (⚙️ Configuración → Conexiones → «Usar el sandbox», `sandbox: { on }` en la config, `config.js`: `remedyOf` y `jiraOf`): encendido, Issues, los escalados, Métricas y los chats hablan con el Remedy y el Jira falsos, con su usuario y su token de escritura, y las credenciales de Remedy y de Jira de la persona se quedan guardadas tal cual; la barra enseña el distintivo «Sandbox» mientras está encendido. El Remedy falso: imita la API REST de Helix (`/api/jwt/login` con token `AR-JWT`; `/api/arsys/v1/entry/{form}` con `q`, `fields`, `sort`, `offset` y `limit`) sobre las incidencias (`HPD:IncidentInterface`: estado y motivo, asignado, ticket de proveedor, resolución, resumen y categorización, que tiene que estar en los catálogos de producto y operacional), sus notas (`HPD:WorkLog`, internas o públicas), sus relaciones (`HPD:Associations`: la recurrencia, hija de su padre) y su historial (`HPD:HelpDesk_AuditLogSystem`, con quién y cuándo de cada cambio). Cada persona de `usuarios.json` lee y escribe, solo lee o nada, y los rechazos salen con el estado y los mensajes ARERR de Remedy. Empieza con las incidencias de prueba (`demo.js`) o con las de un CSV de la consulta (`--csv`); lo guarda en `~/.sia/entorno-falso/remedy/` (lo que había en `~/.sia/remedy-falso/` pasa allí la primera vez), con una copia de cómo empezó (`original.json`) para ver con `--cambios` qué ha cambiado desde SIA (`changes.js`). Con `--antecedentes` añade resueltas y cerradas de ejemplo, hasta dos por centro (solo a los centros que aún no tienen), copiadas de sus abiertas y repartidas por los últimos 3 meses, para probar la búsqueda de antecedentes (`background-samples.js`). El Jira falso imita la API REST v2 de Jira Server con el token personal (`Authorization: Bearer`, los de `tokens.json`: escritura, lectura o sin permiso): leer un ticket con los campos pedidos y su historial (`expand=changelog`), buscar con JQL (`key`, `project`, `status`, `assignee`, `priority`, `issuetype` con `=`, `!=`, `in`, `not in`; texto con `~`; AND y ORDER BY; `validateQuery=warn`, `jql.js`), comentar, cambiar de estado con sus transiciones, editar resumen, descripción y etiquetas y crear tickets (`jira.js`), con los rechazos de Jira (`{ errorMessages, errors }`) y la página `/browse/{clave}` para los enlaces de SIA, donde además se simula al equipo al que se escaló: cambiarle el estado (a uno terminado, como Cerrada, se resuelve) y comentar; los comentarios que llegan desde SIA (reclamaciones, vinculaciones) se marcan «desde SIA» (`http.js`). Sus tickets son una copia del Jira real (`--copiar-jira`, con la VPN y el token de ⚙️ Credenciales → Jira): los del número de proveedor de las incidencias del Remedy falso, todas sus claves, con su contenido (resumen, descripción, estado, comentarios, historial, equipo), sin enlaces ni correos del real; un ticket movido de proyecto se guarda con su clave nueva y la vieja como alias (`copy.js`). Se guardan en `~/.sia/entorno-falso/jira/`, nunca en el repositorio. No va en el instalador |
| `updates/`, `shared/` | `/api/version`; lo común (HTTP, CSV, ids, puertos, cabeceras, permisos, el troceo de entradas de Remedy, la clave de Jira de un texto, los certificados del sistema, la VPN del cliente y el error de lo que falta para su red, `client-network.js`) |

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
primera búsqueda descarga el modelo (~120 MB) una única vez.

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
  (`node server/base/schema-sql.js <clave>` lo imprime con la clave de dueño y
  las skills comunes de `skills/common/`). La instancia tiene **una sola** y
  trabaja contra ella todo el mundo.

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
  dentro cada proyecto lleva su propio token (`server/projects/`).
- La **clave de poder** de cada persona («SIA · email», en
  `platform.person_keys` y Vault) la crea, ajusta y quita el bridge según sus
  vistas: Laboratorio (crear y editar skills), Administración (proyectos) y
  Enlaces (editar enlaces). Quien tiene Administración usa la del
  dueño (skills comunes incluidas). Nadie reparte claves a mano.
- La clave **secret** del proyecto no entra en SIA: solo la tiene quien
  administra el proyecto en Supabase. Los scripts de mantenimiento
  (`scripts/copy-knowledge.mjs`, `mcp/seed-skills.mjs`) la reciben por entorno
  en el momento y no la guardan.
- En SIA, el bridge guarda la sesión de Supabase (el JWT en memoria; el
  refresh token en `~/.sia/config.json` si se marcó «Mantener la sesión») y da
  a la web un token propio. Toda la API y los chats exigen sesión, y cada ruta
  de gestión exige su vista (`server/auth/views.js`): la web esconde lo que no
  toca y el bridge lo rechaza igual.

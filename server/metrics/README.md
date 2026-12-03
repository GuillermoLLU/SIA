# metrics (bridge)

La mitad del bridge de Métricas: trae de Snowflake las incidencias de Remedy del grupo, las guarda en un repositorio local de este ordenador y calcula de ellas el informe que pinta la web (`web/src/metrics`). Aún no está migrada a dominios: cuenta como una feature suelta.

## API

`server/router.js` le pasa `/api/metrics`, que pide sesión y la vista `metrics`.

| Ruta | Qué hace |
|---|---|
| `GET /api/metrics` | `{ data }`: el informe calculado (`null` si aún no hay nada guardado). |
| `GET /api/metrics/ready` | Si se puede actualizar desde Snowflake; fuera de la VPN, 503 con `code: 'vpn'`, sin cargar el conector. |
| `GET /api/metrics/progress` | `{ progress, task }`: por dónde va la tarea en curso y cuál es (`update`, `csv` o `clear`; `null`: ninguna). |
| `POST /api/metrics/update` | Pide a Snowflake lo nuevo y lo cambiado y lo suma al repositorio → `{ meta, counts }`. Con la base vacía admite `{ from, to }`: la primera carga de ese periodo. |
| `POST /api/metrics/cancel` | Cancela la actualización en cualquier fase y la carga de un CSV mientras no haya entrado nada. Antes de guardar, no entra nada. Al recalcular, lo nuevo queda guardado y el informe anterior sigue hasta la siguiente actualización. En la fase de Jira, el informe sale con los tickets que ya había. |
| `POST /api/metrics/csv?name=` | Carga a mano el CSV de la consulta de Remedy. |
| `POST /api/metrics/clear` | Borra todo lo guardado en este ordenador. |
| `GET /api/metrics/sql?from=&to=` | El SQL de un periodo para copiarlo en Snowflake (solo texto). |

## Snowflake

- `snowflake.js` conecta con el usuario de cada persona (Configuración → Conexiones → Snowflake) por SSO: la primera vez abre el navegador para entrar con la cuenta de Inditex y el token queda en la caché de credenciales del sistema. SIA no guarda contraseñas. El rol y el warehouse salen de la configuración (por defecto `R_SGA_USERS` y `COMMON_USERS_WH`).
- Solo responde dentro de la red del cliente: fuera de la VPN no se carga el conector ni se abre el navegador. Si faltan los certificados, los relee del sistema sin reiniciar SIA.
- El conector, `snowflake-sdk`, va con la versión fijada en `package.json` y en `server/package.json`. Se carga en segundo plano al arrancar el bridge.
- `query.js` arma la consulta: las incidencias de `SGA.SIGLO.REMEDY` abiertas desde un límite inferior y cambiadas desde la última modificación guardada menos 6 horas, con sus notas (`REMEDY_WORKLOG`), sus hijas (`REMEDY_ASSOCIATION`) y su historial (`REMEDY_AUDIT_FIELD`). Las fechas van por binds. El límite inferior es el inicio de la primera carga (el 1 de enero de 2025, o el del periodo elegido), que se guarda con ella; en una base que aún no lo tiene guardado, se guarda la apertura más antigua en la siguiente actualización. Si lo guardado es más antiguo, manda lo guardado. No avanza aunque la incidencia más antigua salga del grupo: así llega una incidencia antigua que entra después en el grupo.
- `store.js` la ejecuta en una sola transacción: o entra todo o nada. Guarda solo las del grupo y quita las que salen de él. Al cancelar, la conexión con Snowflake se suelta en cuanto responde al paso en curso, sin bloquear la siguiente actualización. Si se cancela mientras se prepara el conector, ya no se conecta, así que tampoco se abre el navegador del SSO.
- Después, recalcula el informe y pide a Jira los tickets que faltan o siguen sin resolver. Si el informe guardado ya se calculó con lo que hay en el repositorio (cada cambio de incidencias sube su versión, `repo_version`, y el informe guarda con cuál se calculó), no recalcula: solo pregunta a Jira, y recalcula únicamente si Jira trae algún cambio.

## De qué depende

Del compartido global del bridge, `server/shared`:

- `csv.js`: `csvReader`, que lee por trozos el CSV cargado a mano (`store.js`), e `isCsvName`, que rechaza un fichero que no es `.csv` (`routes.js`).
- `http.js`: `failed`, el cierre de errores de cada ruta, que responde con el `status` y el texto del error (`routes.js`).
- `certs.js`: `isCertError`, que reconoce un fallo de Snowflake por faltar los certificados del cliente (`snowflake.js`).
- `client-network.js`: `clientNetworkError`, el error de la red del cliente (sin VPN o sin certificados) que la web sabe explicar (`snowflake.js`).
- `remedy-entries.js`: `entries`, que abre las notas y el historial de Remedy en entradas con fecha, autor y texto (`incidents.js` y `remedy.js`).
- `jira.js`: `jiraKey`, que saca la clave de Jira del ticket de proveedor de Remedy (`remedy.js`).

Además, de `snowflake-sdk` (el conector) y de `node:sqlite` (el repositorio local). Las pruebas usan `undici` (`MockAgent`, para simular Supabase) y el Vite de `web/` (para compilar la web y servirla, con su proxy, en la revisión).

## Datos

- Lee de Snowflake (base `SGA`, esquema `SIGLO`) las tablas de Remedy de arriba, y de Jira los tickets escalados, con el token personal de Jira.
- Lee de la configuración personal (`~/.sia/config.json`) el usuario de Snowflake y las credenciales de Jira, con el store que le pasa la composición.
- Es dueña del repositorio local, `incidencias.sqlite` en el workspace: `incidents`, `audit_events`, `worklog_entries`, `jira_tickets`, `load_floor` (el límite inferior de la consulta) y `repo_version` (la versión de lo guardado). La apertura y la última modificación llevan índice, también en una base de antes, que lo recibe al abrirse: así leer el rango no recorre la tabla. Los datos no salen de este ordenador.

## Pruebas

- Los unitarios que ya había van junto al código (`*.test.js`). Los nuevos van en `pruebas/`, con sus mutantes en `pruebas/mutantes.js`. Sus ayudas (fuentes y repositorio simulados, filas) están en `pruebas/ayudantes.js`, y sus datos fijos, en `pruebas/constantes.js`.
- `pruebas/cancelar.e2e.js` y `pruebas/suelo.e2e.js` abren SIA entero por un solo puerto con `pruebas/ayudantes-revision.js`, lo mismo que `npm run revision`, y le piden por ese puerto. `pruebas/bridge-falso.mjs` simula en el bridge Supabase, la VPN y Snowflake (`pruebas/snowflake-falso.js`): ni abre el navegador ni sale de la máquina.

## Revisión en vivo

```bash
npm run revision -- <puerto>
```

Arranca SIA con el código del árbol para probar Métricas en un navegador, todo por ese puerto (de 1024 a 65535). Compila la web y la sirve con la vista previa de Vite, que reenvía la API (`/api`) y el socket de los chats (`/?a=`) a un bridge propio, con un HOME temporal y en dos puertos libres internos, al azar entre 20000 y 29999. Escribe la dirección y la cuenta, `elena@sia.test`, con una contraseña aleatoria nueva en cada arranque.

- **Snowflake:** es simulado y trae cinco incidencias del grupo. Cada conexión tarda 8 s, para que dé tiempo a pulsar «Cancelar», y no abre el SSO.
- **Jira:** también es simulado. Cada consulta tarda 5 s, para ver su fase. En ella se ofrece «Cancelar», y al cancelar el informe sale con los tickets que ya había.
- **Configuración:** el usuario de Snowflake y Jira ya vienen puestos, con un token aleatorio.
- **Al cerrar:** Ctrl+C para el bridge y borra lo temporal. Lo mismo al cortarse el canal IPC de quien la lanzó, como hacen las pruebas de la web.
- **Errores de arranque:** con el puerto ocupado o mal escrito, lo dice y sale con 2.

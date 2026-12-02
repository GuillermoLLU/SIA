# metrics (bridge)

La mitad del bridge de Métricas: trae de Snowflake las incidencias de Remedy del grupo, las guarda en un repositorio local de este ordenador y calcula de ellas el informe que pinta la web (`web/src/metrics`). Aún no está migrada a dominios: cuenta como una feature suelta.

## API

`server/router.js` le pasa `/api/metrics`, que pide sesión y la vista `metrics`.

| Ruta | Qué hace |
|---|---|
| `GET /api/metrics` | `{ data }`: el informe calculado (`null` si aún no hay nada guardado). |
| `GET /api/metrics/ready` | Si se puede actualizar desde Snowflake; fuera de la VPN, 503 con `code: 'vpn'`, sin cargar el conector. |
| `GET /api/metrics/progress` | Por dónde va la actualización en curso (`null`: ninguna). |
| `POST /api/metrics/update` | Pide a Snowflake lo nuevo y lo cambiado y lo suma al repositorio → `{ meta, counts }`. Con la base vacía admite `{ from, to }`: la primera carga de ese periodo. |
| `POST /api/metrics/cancel` | Cancela la actualización o la carga de un CSV mientras no haya entrado nada. Corta al momento, también mientras Snowflake conecta o ejecuta la consulta. |
| `POST /api/metrics/csv?name=` | Carga a mano el CSV de la consulta de Remedy. |
| `POST /api/metrics/clear` | Borra todo lo guardado en este ordenador. |
| `GET /api/metrics/sql?from=&to=` | El SQL de un periodo para copiarlo en Snowflake (solo texto). |

## Snowflake

- `snowflake.js` conecta con el usuario de cada persona (Configuración → Conexiones → Snowflake) por SSO: la primera vez abre el navegador para entrar con la cuenta de Inditex y el token queda en la caché de credenciales del sistema. SIA no guarda contraseñas. El rol y el warehouse salen de la configuración (por defecto `R_SGA_USERS` y `COMMON_USERS_WH`).
- Solo responde dentro de la red del cliente: fuera de la VPN no se carga el conector ni se abre el navegador. Si faltan los certificados, los relee del sistema sin reiniciar SIA.
- El conector, `snowflake-sdk`, va con la versión fijada en `package.json` y en `server/package.json`. Se carga en segundo plano al arrancar el bridge.
- `query.js` arma la consulta: las incidencias de `SGA.SIGLO.REMEDY` abiertas desde un límite inferior y cambiadas desde la última modificación guardada menos 6 horas, con sus notas (`REMEDY_WORKLOG`), sus hijas (`REMEDY_ASSOCIATION`) y su historial (`REMEDY_AUDIT_FIELD`). Las fechas van por binds. El límite inferior es el inicio de la primera carga (el 1 de enero de 2025, o el del periodo elegido), que se guarda con ella; en una base que aún no lo tiene guardado, se guarda la apertura más antigua en la siguiente actualización. Si lo guardado es más antiguo, manda lo guardado. No avanza aunque la incidencia más antigua salga del grupo: así llega una incidencia antigua que entra después en el grupo.
- `store.js` la ejecuta en una sola transacción: o entra todo o nada. Guarda solo las del grupo y quita las que salen de él. Al cancelar, la conexión con Snowflake se suelta en cuanto responde al paso en curso, sin bloquear la siguiente actualización.

## Datos

- Lee de Snowflake (base `SGA`, esquema `SIGLO`) las tablas de Remedy de arriba, y de Jira los tickets escalados, con el token personal de Jira.
- Lee de la configuración personal (`~/.sia/config.json`) el usuario de Snowflake y las credenciales de Jira, con el store que le pasa la composición.
- Es dueña del repositorio local, `incidencias.sqlite` en el workspace: `incidents`, `audit_events`, `worklog_entries`, `jira_tickets` y `load_floor` (el límite inferior de la consulta). Los datos no salen de este ordenador.

## Pruebas

- Los unitarios que ya había van junto al código (`*.test.js`). Los nuevos van en `pruebas/`, con sus mutantes en `pruebas/mutantes.js`.
- `pruebas/cancelar.e2e.js` y `pruebas/suelo.e2e.js` arrancan el bridge real con `pruebas/ayudantes-e2e.js` y `pruebas/bridge-falso.mjs`, que simula Supabase, la VPN y Snowflake (`pruebas/snowflake-falso.js`): ni abre el navegador ni sale de la máquina.

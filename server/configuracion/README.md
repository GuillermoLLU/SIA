# configuracion (bridge)

La mitad del bridge del dominio configuracion: la configuración personal que la web enseña y guarda en Configuración → Conexiones (Jira, Remedy, el sandbox, las claves de GitHub y el usuario de Snowflake), probar la conexión con Remedy y la versión de SIA. La otra mitad está en [web/src/configuracion](../../web/src/configuracion/).

| Feature | Ruta |
|---|---|
| [ver-configuracion](ver-configuracion/) | `GET /api/config` |
| [guardar-configuracion](guardar-configuracion/) | `PUT /api/config` |
| [probar-remedy](probar-remedy/) | `POST /api/config/remedy/check` |

La composición (`server/index.js`) monta las tres en `/api/config` por su método y su ruta; otra da 404. Piden sesión, como el resto de la API (sesion-exigida, que aplica el router), aunque la configuración es de esta máquina y no de la persona.

## Compartido

No tiene: lo que usan de la configuración personal es del compartido global, porque lo leen también otros dominios: el fichero (`shared/personal-store.js`) y lo que se guarda de Jira, de Remedy, del sandbox y de Snowflake (`cleanJira`, `cleanRemedy`, `cleanSandbox`, `SANDBOX`, `cleanSnowflake` y `SNOWFLAKE`, en `shared/personal-config.js`, que dice también qué Remedy y qué Jira se usan: `remedyOf` y `jiraOf`, los del sandbox si está encendido).

## Datos

El fichero de configuración personal, `~/.sia/config.json`, por máquina y con permisos 0600. Las sesiones y el candado también viven en él, pero no salen ni entran por estas rutas.

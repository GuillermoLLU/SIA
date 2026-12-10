# configuracion (web)

La ventana de Configuración y las conexiones personales: la ventana con una caja por sección, su cabecera con la flecha y la versión de SIA; el sandbox, el acceso a Jira y a Remedy, el usuario de Snowflake de las Métricas y las claves de GitHub de los chats. Lo demás que vive en Configuración (los proveedores de IA, la seguridad, Equipo, Priorización, Skills, Administración y la columna de enlaces) es de sus dominios: cuelga de la ventana que les pasa la composición.

| Feature | Qué hace | Por dónde entra |
|---|---|---|
| [ventana-de-configuracion](ventana-de-configuracion/) | Abre y cierra la ventana, enseña una sección cada vez con su cabecera y su flecha, y la versión | La inicial de la barra de arriba (que pulsa `#settings-btn`) |
| [usar-el-sandbox](usar-el-sandbox/) | Enciende o apaga el sandbox (el Remedy y el Jira falsos), lo prueba y pone el distintivo «Sandbox» en la barra | Configuración → Conexiones → Sandbox |
| [conectar-jira](conectar-jira/) | Guarda la URL base de Jira y el token personal | Configuración → Conexiones → Jira |
| [conectar-remedy](conectar-remedy/) | Guarda la URL de la API de Remedy, el usuario y la contraseña, y prueba la conexión | Configuración → Conexiones → Remedy |
| [conectar-snowflake](conectar-snowflake/) | Guarda el usuario de Snowflake con el que se traen las incidencias a Métricas | Configuración → Conexiones → Snowflake |
| [claves-de-github](claves-de-github/) | Guarda varias claves de GitHub, una activa, y las activa o las quita | Configuración → Conexiones → GitHub |

La composición (`web/src/main.js`) monta la ventana y le pasa el resultado (`onOpen`, `onPane`, `setFull`, `showSide`, `showBox`, `open` y `close`) a las conexiones y a las features de otros dominios que cuelgan de ella; cada una lee lo suyo al abrirse la ventana.

## Compartido

No tiene: ninguna pieza la usan tres de sus features. La regla del clic de más de un doble clic, que usan las conexiones y la barra de arriba, es del compartido global (`ui/doble-clic.js`).

## Datos

No es dueño de ningún dato: lee y guarda la configuración personal del bridge (`GET` y `PUT /api/config`), que vive en esta máquina.

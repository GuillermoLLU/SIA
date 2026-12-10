# ver-mesa (bridge)

`GET /api/issues`: la mesa de quien llama, de la foto puesta al día (con Remedy, si ha caducado, se vuelve a leer antes). Lo suyo en breve (`desk`: lo que es su responsable en Remedy, porque todas las palabras de su nombre están en el asignado, o ha cogido en SIA; lo que le han traspasado lleva de quién viene, cuándo y por qué), cuántas libres le tocan de sus orígenes (`free`) y la siguiente en el orden de su regla (`next`), si puede coger otra (`canTake`: con 5 en curso, Asignadas o En curso, no), lo resuelto hoy según Remedy por origen (`today`), lo medido en SIA las últimas 12 semanas (`history`: cogidas por semana y origen, las de hoy, la media por semana, el tanto por ciento cogido a tiempo, crítica 15 minutos y alta 2 horas, y el tiempo medio en coger, solo de las que cogió uno mismo y sigue teniendo) y los escalados de todo el equipo (`escalations`: las pendientes con un Jira, primero las de Jira resuelto y luego lo más parado, con su dueño, si es suya, el estado de su Jira y el enlace a la base del Jira que se usa, el de la persona o, con el Sandbox encendido, el falso, y cuándo se miró Jira).

| Respuesta | Cuándo |
|---|---|
| 200 `{ taken, remedy, free, next, maxDoing, canTake, desk, today, history, escalations }` (`remedy`: si las issues salen de Remedy, y entonces la web no ofrece cargar un CSV) | Siempre que la base responda |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |
| Estado de Remedy | No se puede leer la foto de Remedy y no hay ninguna anterior de esa conexión: el rechazo de Remedy, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerMesa({ foto, platform, visto, leerConfig })`, desde `server/index.js`, que le pasa `GET /api/issues` con la foto, el cliente de la base de la instancia, lo último que ha visto [vigilar-los-jira](../vigilar-los-jira/) y cómo leer la configuración personal.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_list_rules`, `platform_my_transfers` y `platform_my_issue_events`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Dato ajeno: la base de Jira de la persona (Configuración → Conexiones) o, con el Sandbox encendido, la del Jira falso, que lee con la lectura de la configuración personal que le pasa la composición y `jiraOf` (`shared/personal-config.js`).
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición y que pone al día antes de leer), la cola (`compartido/cola.js`), las reglas (`compartido/reglas.js`), si una issue es suya (`compartido/es-mia.js`), lo de una fila (`compartido/breve.js`) y los orígenes (`compartido/origen.js`).
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/jira.js` (`jiraKey`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoFija`, `fotoQueSePoneAlDia`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `LUIS`, `QUIEN`, `TOMADA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

El tope de 5 en curso y cuándo se puede coger otra están duplicados en [coger-siguiente](../coger-siguiente/), y las pendientes con un Jira, en [vigilar-los-jira](../vigilar-los-jira/): cada pieza la usan solo esas dos features.

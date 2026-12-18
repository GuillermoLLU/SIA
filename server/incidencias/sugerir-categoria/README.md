# sugerir-categoria (bridge)

`GET /api/issues/:id/resolve/suggestion`: la categoría de cierre que propone la IA para una issue, con su porqué: `{ category, reason }`. Solo sobre una issue de la foto que sea de quien llama y aún abierta, como Resolver (`compartido/resoluble.js`).

Con el último diagnóstico y la última resolución de la issue (de Remedy o de las notas internas o públicas del equipo en SIA, `compartido/notas-del-equipo.js`) le pregunta a Copilot qué categoría de la lista de su ticket le corresponde (`compartido/categorias.js`), sin NO ANALIZADA, que exige haber revisado los logs. La pregunta (`ayudantes-pregunta.js`) lleva las instrucciones, cada categoría con su criterio (el de la base de conocimiento; CONSULTA GENERICA aún no tiene) y, entre marcas `<dato>` y hasta 4000 caracteres cada uno, el título, lo que dice el centro, el diagnóstico y la resolución; lo que va dentro de las marcas es del ticket, no instrucciones, y no puede cerrarlas.

De la respuesta (`ayudantes-respuesta.js`) solo vale una categoría de esa lista, en su primera línea (sin adornos alrededor ni distinguir mayúsculas); el resto es el porqué, hasta 300 caracteres. Cualquier otra cosa, NINGUNA incluida, es que no propone ninguna.

| Respuesta | Cuándo |
|---|---|
| 200 `{ category, reason }` | La propone |
| 200 `{ category: null, reason: 'Sin diagnóstico ni resolución, no hay en qué basarse.' }` | No hay diagnóstico ni resolución: no pregunta |
| 200 `{ category: null, reason: 'La IA no ve una categoría clara con lo que hay.' }` | La IA no da una de la lista |
| 200 `{ category: null, reason: 'No se ha podido preguntar a la IA.' }` | Copilot no responde (sin sesión, sin CLI, error o más de un minuto) |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue / no está en la foto |
| 403 «Solo puedes resolver tus incidencias.» | No es suya |
| 409 «Esta incidencia ya está resuelta o cerrada.» | Ya no está abierta |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

Si la misma persona la pide otra vez para la misma issue mientras se pregunta, recibe la misma respuesta: se pregunta una sola vez.

## Cómo se invoca

`rutaSugerirCategoria({ foto, platform, preguntar })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/resolve/suggestion` y, en `preguntar`, cómo se le hace una pregunta a Copilot ([preguntar-una-vez](../../asistente/preguntar-una-vez/), del dominio asistente).

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_issue_notes`, las notas del equipo de la issue), por el cliente que le pasa la composición, con el JWT de quien llama.
- Copilot, por lo que le pasa la composición.
- Compartido de incidencias: la foto (`compartido/foto.js`), si es suya y se puede resolver (`compartido/resoluble.js`), las categorías de su ticket (`compartido/categorias.js`), las notas del método (`compartido/notas-del-metodo.js`) con las del equipo (`compartido/notas-del-equipo.js`) y la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` y `compartido/pruebas/constantes.js` de incidencias; el arnés de e2e (`compartido/pruebas/ayudantes-e2e.js`, `abrirConIncidencias`), con un Copilot falso al principio del `PATH` del bridge que propone la primera categoría de la lista (`pruebas/copilot-falso.js`, `pruebas/ayudantes-e2e.js`), para no preguntar al de verdad; y `shared/pruebas` del compartido global.

NO ANALIZADA (`SIN_ANALIZAR`) la lleva también [resolver-issue](../resolver-issue/): solo la usan las dos, así que cada una lleva la suya.

## Datos

No guarda nada. Lo que se pregunta (título, lo que dice el centro, diagnóstico y resolución de la issue) sale hacia Copilot (GitHub) con la cuenta de quien resuelve, como en el chat de la issue.

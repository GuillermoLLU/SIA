# crear-grupo (bridge)

`POST /api/issues/:id/recurrence/group { children, problem }`: el paso 2 del asistente de recurrencia. Crea un grupo nuevo con la issue y las marcadas, que tienen que ser incidencias abiertas de su módulo sin familia ([buscar-recurrencia](../buscar-recurrencia/)), y el problema que comparten, escrito por el técnico (hasta 1.000 caracteres).

La padre es la de mayor criticidad y, a igual criticidad, la más antigua (y, a la misma hora, la de código menor); las demás pasan a ser sus hijas. En la misma operación de la base, todas pasan a quien crea el grupo, aunque la padre o alguna de las marcadas las tuviera otro técnico, para que trabaje en la padre, y queda en todas las incidencias del grupo la nota [RECURRENCIA] «Nuevo grupo de incidencias recurrentes que tratan el problema: {problema}. Padre: {padre}; hijas: {hijas}.».

Da quién las tiene ahora (`holder`), la padre (`parent`) y la familia como queda (`family`, con sus antecedentes).

| Respuesta | Cuándo |
|---|---|
| 200 `{ holder, parent, family }` | Creado |
| 400 «Marca al menos una incidencia con el mismo problema.» | Sin marcadas |
| 400 «Una de las marcadas ya no se puede agrupar: vuelve a buscar.» | Una repetida o que no está entre las abiertas sin familia de su módulo |
| 400 «Escribe el problema que comparten.» | Sin problema, o solo con espacios |
| 400 «El problema admite hasta 1.000 caracteres.» | Más largo |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (403 «Esa issue no es tuya.»; «Una de ellas ya está en una familia.»; que quien recibe no conoce su origen); 503 si no responde |

## Cómo se invoca

`rutaCrearGrupo({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/group`.

## De qué depende

- La base de la instancia (`platform_issue_links`, `platform_issue_claims`, `platform_create_recurrence_group` y, para la familia, `platform_issue_backgrounds`), por el cliente que le pasa la composición, con el JWT de quien llama. La base comprueba que la issue es de quien llama y que ninguna está ya en una familia, y lo hace todo o nada.
- Compartido de incidencias: la foto (`compartido/foto.js`), las candidatas (`compartido/candidatas.js`), la familia como queda (`compartido/leer-familia.js`), el origen de una issue (`compartido/ayudantes-origen.js`), si un texto tiene algo escrito (`compartido/con-texto.js`) y la forma del id, sus avisos y el peso de cada criticidad (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

Los orígenes de cada issue para la base (`origenesDe`) los lleva igual [vincular-a-grupo](../vincular-a-grupo/), con su copia.

La lógica pura (`ayudantes.js`: qué falla en el grupo, la padre por criticidad y edad, la nota y los orígenes) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e crea un grupo y lee la familia desde una hija.

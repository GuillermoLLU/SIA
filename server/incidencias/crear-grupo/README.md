# crear-grupo (bridge)

`POST /api/issues/:id/recurrence/group { children, problem }`: el paso 2 del asistente de recurrencia. Crea un grupo nuevo con la issue de quien llama y las marcadas, que tienen que ser incidencias abiertas de su módulo sin familia en Remedy ([buscar-recurrencia](../buscar-recurrencia/)), y el problema que comparten, escrito por el técnico (hasta 1.000 caracteres).

La padre es la de mayor criticidad y, a igual criticidad, la más antigua (y, a la misma hora, la de código menor); las demás serán sus hijas. Las relaciones viven solo en Remedy y SIA aún no escribe allí, así que no las guarda: con las funciones de siempre de la base, una detrás de otra, todas pasan a quien crea el grupo, aunque la padre o alguna de las marcadas las tuviera otro técnico, para que trabaje en la padre (`platform_claim_next_issue` las libres y `platform_take_issue` las de otro), y queda en todas la nota [RECURRENCIA] «Nuevo grupo de incidencias recurrentes que tratan el problema: {problema}. Padre: {padre}; hijas: {hijas}.» (`platform_add_issue_note`).

Da quién las tiene ahora (`holder`), la padre (`parent`), la familia de la issue, que sigue como en Remedy (`family`), y las relaciones que faltan en Remedy (`remedy`: una `{ parent, child }` por hija).

| Respuesta | Cuándo |
|---|---|
| 200 `{ holder, parent, family, remedy }` | Creado en SIA |
| 403 «Esa issue no es tuya.» | Quien llama no la tiene en SIA ni es su responsable en Remedy |
| 400 «Marca al menos una incidencia con el mismo problema.» | Sin marcadas |
| 400 «Una de las marcadas ya no se puede agrupar: vuelve a buscar.» | Una repetida o que no está entre las abiertas sin familia de su módulo |
| 400 «Escribe el problema que comparten.» | Sin problema, o solo con espacios |
| 400 «El problema admite hasta 1.000 caracteres.» | Más largo |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (que quien llama no conoce su origen); 503 si no responde |

## Cómo se invoca

`rutaCrearGrupo({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/group`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_claim_next_issue`, `platform_take_issue` y `platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama. No es todo o nada: si una llamada falla, las de antes quedan hechas.
- Compartido de incidencias: la foto (`compartido/foto.js`), si la issue es de quien llama (`compartido/es-mia.js`), las candidatas (`compartido/candidatas.js`), la familia (`compartido/familia.js`), las llamadas de notas y traspasos y quién tiene cada issue (`compartido/llamadas.js`), hacerlas una detrás de otra (`compartido/en-orden.js`), los orígenes de cada issue para la base (`compartido/origen.js`, `origenesDe`), si un texto tiene algo escrito (`compartido/con-texto.js`) y la forma del id, sus avisos y el peso de cada criticidad (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes.js`: qué falla en el grupo, la padre por criticidad y edad y la nota) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e crea un grupo y comprueba las notas y las relaciones que faltan en Remedy.

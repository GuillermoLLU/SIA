# hijas-por-resolver (bridge)

`GET /api/issues/:id/children`: al resolver la padre de un grupo, las hijas por las que seguir. De la familia de la issue (sus hijas de Remedy, por su campo `related`, y las de SIA), da:

- `children`: las que son de quien llama (responsable en Remedy o cogidas por él en SIA) y siguen abiertas (Asignada, En curso o Pendiente), por orden: primero la de mayor criticidad y, a igual criticidad, la más antigua (y, a la misma hora, la de código menor).
- `skipped`: las demás, que se saltan: de otro técnico, ya cerradas o fuera de la foto.

Una issue que no es padre de ninguna da las dos listas vacías. Solo sobre una issue de la foto que sea de quien llama.

| Respuesta | Cuándo |
|---|---|
| 200 `{ children, skipped }` | Es una issue tuya de la foto |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 403 «Solo puedes resolver tus incidencias.» | No es tuya |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaHijasPorResolver({ foto, platform })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/children`. La usa [seguir-por-las-hijas](../../../web/src/incidencias/seguir-por-las-hijas/) en la web.

## De qué depende

- La base de la instancia (`platform_issue_links` y `platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`), si es suya (`compartido/ayudantes-mia.js` y `compartido/es-mia.js`), los enlaces y las hijas de una padre (`compartido/ayudantes-familia.js`), las criticidades y los estados abiertos (`compartido/constantes.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes.js`: qué hijas se visitan y cuáles se saltan; `ayudantes-orden.js`: el orden por criticidad y antigüedad, la misma regla con la que [crear-grupo](../crear-grupo/) elige la padre, en su propia copia porque solo la usan dos features) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e pide las hijas de una padre con hijas mías, de otro, cerradas y fuera de la foto.

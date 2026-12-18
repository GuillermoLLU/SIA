# coger-siguiente (bridge)

`POST /api/issues/next`: «Asignar siguiente issue». Calcula la cola de quien llama, lo libre de sus orígenes (Asignada, sin responsable en Remedy y sin coger en SIA) en el orden de su regla (la de su rol o la suya; sin ninguna, la básica; si es de reparto de serie, solo con las que entran en ella, dentro o fuera de SLA), y manda a la base las 500 primeras: la base se queda con la primera que nadie tenga, de una vez, así que dos personas nunca se llevan la misma. Con 5 en curso no coge otra.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | La que se lleva, o `null` si no queda ninguna libre |
| 409 «Ya tienes 5 en curso: resuelve alguna antes de coger otra.» | Tiene 5 Asignadas o En curso |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaCogerSiguiente({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/next`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_list_rules` y `platform_claim_next_issue`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la cola (`compartido/cola.js`), las reglas (`compartido/reglas.js`), si una issue es suya (`compartido/es-mia.js`) y los orígenes (`compartido/origen.js`).
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoFija`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

El tope de 5 en curso y cuándo se puede coger otra están duplicados en [ver-mesa](../ver-mesa/): solo los usan las dos.

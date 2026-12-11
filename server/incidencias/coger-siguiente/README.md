# coger-siguiente (bridge)

`POST /api/issues/next`: «Asignar siguiente issue». Calcula la cola de quien llama, lo libre de sus orígenes (Asignada, sin responsable en Remedy y sin coger en SIA) en el orden de su regla (la de su rol o la suya; sin ninguna, la básica), y manda a la base las 500 primeras: la base se queda con la primera que nadie tenga, de una vez, así que dos personas nunca se llevan la misma. Con 5 en curso no coge otra. Con Remedy conectado, la que se lleva pasa en Remedy a su nombre, aún Asignada; si ya lo lleva, no se cambia nada, y si Remedy no lo acepta, vuelve a la cola de SIA (`platform_release_issue`) y llega su motivo.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id }` | La que se lleva, o `null` si no queda ninguna libre |
| 409 «Ya tienes 5 en curso: resuelve alguna antes de coger otra.» | Tiene 5 Asignadas o En curso |
| Estado de Remedy «No se ha podido coger INC…: motivo» | Remedy no la pasa a su nombre (503 si no dice estado); vuelve a la cola |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaCogerSiguiente({ foto, platform, enRemedy })`, desde `server/index.js`, que le pasa `POST /api/issues/next`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_list_rules`, `platform_claim_next_issue` y, si Remedy no la acepta, `platform_release_issue`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la escritura en Remedy (`compartido/remedy.js`, `escrituraEnRemedy`, que también le da), lo que cambia en Remedy al coger (`compartido/ayudantes-coger.js`), la cola (`compartido/cola.js`), las reglas (`compartido/reglas.js`), si una issue es suya (`compartido/es-mia.js`) y los orígenes (`compartido/origen.js`).
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`enRemedyFalso`, `fotoCon`, `fotoFija`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `QUIEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

El tope de 5 en curso y cuándo se puede coger otra están duplicados en [ver-mesa](../ver-mesa/): solo los usan las dos.

# buscar-issue (bridge)

`GET /api/issues/search?q=`: «Llamada de un centro». Busca una issue de la foto por su número de Remedy, sea de quien sea: vale el número entero o un trozo, y solo cuentan las cifras, cuatro como mínimo. Primero la que coincide entera, sin los ceros de delante; luego las que acaban así (lo que se dicta por teléfono suele ser el final) y luego las que lo contienen; a igualdad, la que se movió más tarde. Como mucho, ocho, en breve y con quién la tiene en SIA (`holder`), o nadie.

| Respuesta | Cuándo |
|---|---|
| 200 `{ results }` | Siempre que la base responda; sin cuatro cifras, ninguna |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaBuscarIssue({ foto, platform })`, desde `server/index.js`, que le pasa `GET /api/issues/search`.

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición) y lo de una fila (`compartido/breve.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`BASE_DE_LA_ISSUE`, `LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

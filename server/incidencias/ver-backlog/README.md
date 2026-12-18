# ver-backlog (bridge)

`GET /api/backlog?rule=<id>`: el Backlog del equipo. Lo que nadie tiene (Asignada, sin responsable en Remedy y sin coger en SIA), solo de los orígenes de quien mira (sin ese conocimiento, ni se ve), en el orden en que la regla pedida lo iría repartiendo (la básica si no se pide o ya no existe; si es de reparto de serie, solo lo que entra en ella, dentro o fuera de SLA), en breve, con la hora de la foto, la regla con la que se ordena y las reglas que hay. La prioridad de una issue es la etiqueta PRIO de Remedy: SIA no lleva una lista propia.

| Respuesta | Cuándo |
|---|---|
| 200 `{ taken, rule, rules, issues }` | Siempre que la base responda |
| 401 / 403 / 423 | Sin sesión, sin la vista Backlog o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaVerBacklog({ foto, platform })`, desde `server/index.js`, que le pasa `GET /api/backlog`.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_list_rules`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la cola (`compartido/cola.js`), las reglas (`compartido/reglas.js`), lo de una fila (`compartido/breve.js`) y los orígenes (`compartido/origen.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoFija`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `QUIEN`, `TOMADA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

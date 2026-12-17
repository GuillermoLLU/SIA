# buscar-recurrencia (bridge)

`GET /api/issues/:id/recurrence`: las candidatas de los tres pasos del asistente de recurrencia de una issue, todas de la foto, cada una con su ficha (código, estado, centro, texto, notas de Remedy, criticidad, fecha de alta, cuántas hijas tiene, su Jira si está escalada y quién la tiene en SIA):

- `parents`: las padres abiertas (Asignada, En curso o Pendiente) de cualquier módulo y centro, para vincularla a un grupo.
- `loose`: las abiertas del mismo módulo (la categorización de nivel 3) que no están en ninguna familia, para crear un grupo nuevo.
- `history`: todas las cerradas del mismo módulo, de cualquier centro y estén o no en un grupo, para los antecedentes.
- `group`: si la issue ya está en un grupo, la ficha de su padre (sea ella misma o la padre de la que cuelga), para añadirle incidencias; si no, `null`.

Sin módulo, solo hay padres abiertas.

| Respuesta | Cuándo |
|---|---|
| 200 `{ parents, loose, history, group }` | Está en la foto |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaBuscarRecurrencia({ foto, platform })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/recurrence`.

## De qué depende

- La base de la instancia (`platform_issue_links` y `platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`), las candidatas (`compartido/candidatas.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

No toma decisiones propias: qué es candidata lo decide el compartido, con sus unitarias y mutantes. La ruta lleva unitarias con la base falsa y el e2e pide las candidatas de una foto con las tres clases.

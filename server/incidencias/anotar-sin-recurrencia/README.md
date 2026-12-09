# anotar-sin-recurrencia (bridge)

`POST /api/issues/:id/recurrence/none`: «Sin recurrencia» en una issue de mi mesa aún sin relacionar. Deja la nota [RECURRENCIA] que dice que no hay otras abiertas del mismo problema por los filtros del método («Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro BR (100297).», o «en el módulo EPAC (SISU)»), en SIA y, como nota de trabajo interna, en Remedy. Es una de las notas que solo deja SIA. Dice además lo que toca después, los antecedentes (`next`, como en [relacionar-recurrencia](../relacionar-recurrencia/)).

| Respuesta | Cuándo |
|---|---|
| 200 `{ id, remedy, next, warning? }` | Anotada (`remedy`: si llegó a Remedy; `warning`, si Remedy no la aceptó y se quedó en SIA) |
| 409 «Ya está relacionada: su recurrencia es la de su grupo.» | Es hija o padre en Remedy |
| 403 «Solo puedes anotar la recurrencia de tus incidencias.» | No es de mi mesa |
| 404 | El id no es el de una issue o no está en la foto |
| Estado de la base | La base lo rechaza, con su motivo |

## Cómo se invoca

`rutaAnotarSinRecurrencia({ foto, platform, enRemedy, lectura })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/none`. Lo hace `anotarSinRecurrencia` (`ayudantes.js`).

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes` y `platform_add_issue_note`), con el JWT de quien llama.
- Compartido de incidencias: la foto, la issue mía con sus notas y lo que sigue (`compartido/relaciones.js`: `issueMiaConNotas` y `loQueSigue`), la nota y el nombre de los centros (`compartido/ayudantes-relaciones.js`), dejar la nota (`compartido/nota-de-sia.js`, con la escritura en Remedy) y la forma del id.
- Compartido global: `shared/http.js` y `shared/con-estado.js`.
- Solo en las pruebas: los ayudantes y constantes de `compartido/pruebas/` y el arnés de sus e2e.

`ayudantes.js` lleva sus unitarias y sus mutantes (`pruebas/mutantes.js`).

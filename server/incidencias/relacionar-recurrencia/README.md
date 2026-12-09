# relacionar-recurrencia (bridge)

`POST /api/issues/:id/recurrence { to, parent? }`: relacionar en Remedy lo confirmado en [preparar-recurrencia](../preparar-recurrencia/). El plan se vuelve a hacer con las relaciones de Remedy de ahora y, si sigue valiendo, cada hija se relaciona con su padre («Duplicate of», en `HPD:Associations`), por orden; después deja en la issue la nota [RECURRENCIA] del plan, en SIA y, como nota de trabajo interna, en Remedy (es una de las notas que solo deja SIA: a mano no se escribe). Dice además lo que toca después: los antecedentes (`next`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok, kind, parent, links, next, warning? }` | Relacionadas. `next`: `null` si los antecedentes ya están anotados, `register` si su grupo ya tiene resueltas o cerradas, `search` si hay que buscarlos; `warning`, si la nota no llegó a Remedy (se queda en SIA) |
| Los del plan | Ver [preparar-recurrencia](../preparar-recurrencia/) |
| Estado de Remedy, con «Relacionadas: …» | Remedy rechaza una a medias: se dice cuáles quedaron relacionadas y cuál no |
| 409 «Las relaciones van en Remedy…» | Remedy dejó de estar configurado al escribir |

## Cómo se invoca

`rutaRelacionarRecurrencia({ foto, platform, enRemedy, lectura })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes` y `platform_add_issue_note`), con el JWT de quien llama.
- Compartido de incidencias: la foto, lo que se lee de Remedy al momento y relacionar en él (`compartido/remedy.js`: `lecturaDeRemedy` y `escrituraEnRemedy`, `relacionar`), relacionar y lo que sigue (`compartido/relaciones.js`: `relacionarEnRemedy` y `loQueSigue`), su nota (`compartido/nota-de-sia.js`) y la forma del id.
- Compartido global: `shared/http.js`.
- Solo en las pruebas: los ayudantes y constantes de `compartido/pruebas/` y el arnés de sus e2e.

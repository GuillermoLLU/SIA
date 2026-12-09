# relacionar-antecedentes (bridge)

`POST /api/issues/:id/background { to, parent?, days }`: relacionar en Remedy los antecedentes confirmados en [preparar-antecedentes](../preparar-antecedentes/), como [relacionar-recurrencia](../relacionar-recurrencia/): el plan otra vez con las relaciones de ahora, cada hija con su padre por orden y, después, la nota [ANTECEDENTES] en SIA y en Remedy.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok, kind, parent, links, warning? }` | Relacionados |
| Los del plan y los de relacionar | Ver [preparar-antecedentes](../preparar-antecedentes/) y [relacionar-recurrencia](../relacionar-recurrencia/) |

## Cómo se invoca

`rutaRelacionarAntecedentes({ foto, platform, enRemedy, lectura })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/background`. Lo hace `relacionarEnRemedy` del compartido con el paso de los antecedentes.

## De qué depende

Lo mismo que [relacionar-recurrencia](../relacionar-recurrencia/), y además las resueltas del periodo de Remedy (`lecturaDeRemedy`, `resueltas`).

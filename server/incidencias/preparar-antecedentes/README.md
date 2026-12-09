# preparar-antecedentes (bridge)

`POST /api/issues/:id/background/plan { to, parent?, days }`: el plan de relacionar una issue de mi mesa con los antecedentes elegidos (`to`, entre 1 y 20, de las resueltas o cerradas del periodo `days` de Remedy), para confirmarlo: como el de la recurrencia ([preparar-recurrencia](../preparar-recurrencia/)), un grupo nuevo o unirse al que ya tiene alguna. Relacionarlos los mete en el grupo: la próxima vez, serán los antecedentes del grupo. La nota es la [ANTECEDENTES]: «Antecedentes: INC… (resuelta el 20/11/2026). Relacionados en Remedy con el grupo de INC…» (o «en un grupo nuevo, con INC… de padre»). Antes, la recurrencia tiene que estar hecha (relacionada o con su nota, en Remedy o en SIA).

| Respuesta | Cuándo |
|---|---|
| 200 `{ kind, parent, defaultParent, links, note, members }` | El plan |
| 409 «Primero, la recurrencia: relaciónala o marca «Sin recurrencia».» | La recurrencia no está hecha |
| 409 «Ya no están entre las resueltas del periodo: …» | Alguna elegida no está entre las del periodo |
| Los demás del plan | Ver [preparar-recurrencia](../preparar-recurrencia/) |

## Cómo se invoca

`rutaPrepararAntecedentes({ foto, platform, lectura })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/background/plan`. El plan lo hace `planDeRelacionar` del compartido con el paso de los antecedentes.

## De qué depende

Lo mismo que [preparar-recurrencia](../preparar-recurrencia/), y además las resueltas del periodo de Remedy (`lecturaDeRemedy`, `resueltas`).

Escribir el plan confirmado es de [relacionar-antecedentes](../relacionar-antecedentes/).

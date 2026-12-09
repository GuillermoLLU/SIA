# preparar-recurrencia (bridge)

`POST /api/issues/:id/recurrence/plan { to, parent? }`: el plan de relacionar una issue de mi mesa con las abiertas elegidas (`to`, entre 1 y 20 números de la foto), para que el técnico lo confirme antes de escribir nada. Mira en Remedy, al momento y sin la foto, las relaciones de la issue y de las elegidas:

- Si ninguna tiene, es un **grupo nuevo**: la padre, por defecto, la de mayor prioridad y, de esas, la más antigua (`defaultParent`); el técnico puede elegir otra de ellas (`parent`) y las demás pasan a ser sus hijas.
- Si alguna ya es de un grupo, las demás **se unen** a él como hijas, con su padre.
- De dos grupos distintos no se puede (Remedy no deja que una padre sea hija de otra), ni si ya son todas del mismo grupo.

| Respuesta | Cuándo |
|---|---|
| 200 `{ kind: 'new' \| 'join', parent, defaultParent, links: [[hija, padre]], note, members }` | El plan: lo que irá a Remedy, la nota [RECURRENCIA] y cada una en breve con el nombre de su centro y sus relaciones |
| 400 «Elige entre 1 y 20 incidencias para relacionar.» / «Una incidencia no se relaciona consigo misma.» | Lo elegido no vale |
| 403 «Solo puedes relacionar tus incidencias.» | No es de mi mesa |
| 404 | El id no es el de una issue o no está en la foto |
| 409 «Ya no están en la foto: …» | Alguna elegida ya no está |
| 409 «Las relaciones van en Remedy: configúralo…» | Sin Remedy |
| 409 con el motivo | De grupos distintos, ya todas del mismo grupo, la padre elegida no es del grupo o el grupo ya tiene otra |
| Estado de la base o de Remedy | Lo rechazan, con su motivo |

## Cómo se invoca

`rutaPrepararRecurrencia({ foto, platform, lectura })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/plan`. El plan lo hace `planDeRelacionar` del compartido (`compartido/relaciones.js`) con el paso de la recurrencia.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_issue_notes`), con el JWT de quien llama.
- Compartido de incidencias: la foto, lo que se lee de Remedy al momento (`compartido/remedy.js`, `lecturaDeRemedy`: sus relaciones), el plan (`compartido/relaciones.js` y sus reglas, `compartido/ayudantes-relaciones.js`: `planDelGrupo`) y la forma del id.
- Compartido global: `shared/http.js` (`json`, `failed` y `readBody`).
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` (`lecturaFalsa`, `fotoCon`, `plataformaFalsa`, `servirComo`), sus constantes y el arnés de sus e2e.

Escribir el plan confirmado es de [relacionar-recurrencia](../relacionar-recurrencia/).

# buscar-antecedentes (bridge)

`GET /api/issues/:id/background?center=&module=&q=&days=`: buscar los antecedentes de una issue de la foto puesta al día, el paso del método que va después de la recurrencia: las incidencias pasadas, resueltas o cerradas, del mismo problema. Se buscan como la recurrencia (los mismos filtros y los del método por defecto, [buscar-recurrencia](../buscar-recurrencia/)), pero entre las resueltas y cerradas del grupo del periodo pedido (`days`: 7, 30 o 90; otro o ninguno, 90), que se leen de Remedy al buscar (la foto solo guarda las de la última semana) y valen 5 minutos por periodo; de la que se resolvió más tarde a la primera. Da además los antecedentes que ya tiene su grupo en Remedy ahora (las de su grupo resueltas o cerradas), para registrarlos tal cual.

| Respuesta | Cuándo |
|---|---|
| 200 `{ filters, method, days, periods, options, candidates, group: { parent, found } }` | Hay Remedy |
| 409 «Las relaciones van en Remedy: configúralo…» | Sin Remedy |
| 404 | El id no es el de una issue o no está en la foto |
| Estado de Remedy | No se pueden leer las resueltas, sus relaciones o la foto |

## Cómo se invoca

`rutaBuscarAntecedentes({ foto, lectura })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/background` con la consulta. La búsqueda la hace `buscarAntecedentes` (`ayudantes-buscar.js`) y su respuesta, `busquedaDeAntecedentes` (`ayudantes.js`, puro).

## De qué depende

- Compartido de incidencias: la foto, lo que se lee de Remedy al momento (`compartido/remedy.js`, `lecturaDeRemedy`: las resueltas, las relaciones y las de su grupo), los de su grupo (`compartido/relaciones.js`, `losDelGrupo`), las reglas de las relaciones (`compartido/ayudantes-relaciones.js`) y la forma del id.
- Compartido global: `shared/http.js` y `shared/con-estado.js`.
- Solo en las pruebas: los ayudantes y constantes de `compartido/pruebas/` y el arnés de sus e2e.

`ayudantes.js` lleva sus unitarias y sus mutantes. Relacionar los elegidos es de [preparar-antecedentes](../preparar-antecedentes/) y [relacionar-antecedentes](../relacionar-antecedentes/); registrar los del grupo, de [registrar-antecedentes](../registrar-antecedentes/); decir que no los hay, de [anotar-sin-antecedentes](../anotar-sin-antecedentes/).

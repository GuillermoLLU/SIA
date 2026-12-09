# buscar-recurrencia (bridge)

`GET /api/issues/:id/recurrence?center=&module=&q=`: buscar la recurrencia de una issue de la foto puesta al día, el primer paso de la pestaña Relaciones. Las candidatas son las otras abiertas (Asignada, En curso o Pendiente) del mismo origen (SGA o SISU) que cumplen los filtros: el centro, el módulo (el nivel 3 de su categorización de producto) y las palabras clave (todas, en su número, su resumen o lo que dice el centro, sin distinguir mayúsculas ni tildes; hasta 100 caracteres). Sin centro ni módulo en la consulta, los del método (en SGA, su centro y cualquier módulo; en SISU, su módulo y cualquier centro); vacío es «todos». Las decide el técnico: SIA las enseña, de la más antigua a la más nueva.

| Respuesta | Cuándo |
|---|---|
| 200 `{ filters, method, options, centerName, parent, children, group, candidates, note }` | Está en la foto |
| 404 «No existe.» | El id no es el de una issue |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| Estado de Remedy | No se puede poner al día la foto de Remedy y no hay ninguna anterior |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

`filters` es lo buscado y `method`, los filtros del método; `options`, por qué se puede filtrar (los centros, con el nombre de su almacén, y los módulos de las abiertas del mismo origen y de la propia issue); `centerName`, el nombre de su centro (el nivel 1 de producto sin «AYS », el que más llevan sus incidencias); `parent` y `children`, su recurrencia en Remedy; `group`, su grupo para dibujarlo; `candidates`, cada una en breve con el nombre de su centro, su módulo y su familia (`inFamily`: ya es del mismo grupo); y `note`, la nota de «Sin recurrencia».

## Cómo se invoca

`rutaBuscarRecurrencia({ foto })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/recurrence` con la consulta.

## De qué depende

- Compartido de incidencias: la foto (`compartido/foto.js`, que le da la composición y que pone al día antes de buscar), las reglas de las relaciones (`compartido/ayudantes-relaciones.js`: `filtrosDeBusqueda` y `recurrenciaDe`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoQueSePoneAlDia`, `servirComo`, `issue`), `compartido/pruebas/constantes.js` (`DE_RELACIONES`, `ESTA`), el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`) y `shared/pruebas/` (`pedir`, `E2E`).

Las reglas son del compartido, con sus unitarias y mutantes; aquí, las de la ruta y el e2e. Relacionar las elegidas es de [preparar-recurrencia](../preparar-recurrencia/) y [relacionar-recurrencia](../relacionar-recurrencia/); decir que no la hay, de [anotar-sin-recurrencia](../anotar-sin-recurrencia/).

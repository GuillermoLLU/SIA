# ver-incidencia (bridge)

`GET /api/issues/:id/detail`: una incidencia por su número, para ver su detalle desde una búsqueda de relaciones (una candidata de la recurrencia o un antecedente): de la foto puesta al día o, si no está (una resuelta hace tiempo o de otro grupo), de Remedy ahora, con sus notas de trabajo y su recurrencia.

| Respuesta | Cuándo |
|---|---|
| 200 `{ issue }` | Está en la foto o en Remedy |
| 404 «No existe.» | El id no es el de una issue |
| 404 «Esa incidencia no está en la foto ni en Remedy.» | No está en ninguno (sin Remedy, solo se mira la foto) |
| Estado de Remedy | No se puede leer, con su motivo |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaVerIncidencia({ foto, lectura })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/detail`.

## De qué depende

- Compartido de incidencias: la foto, lo que se lee de Remedy al momento (`compartido/remedy.js`, `lecturaDeRemedy`: `incidencias`) y la forma del id.
- Compartido global: `shared/http.js`.
- Solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `fotoQueSePoneAlDia`, `lecturaFalsa`, `servirComo`, `issue`), sus constantes y el arnés de sus e2e.

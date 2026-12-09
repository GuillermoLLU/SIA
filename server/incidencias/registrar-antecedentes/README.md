# registrar-antecedentes (bridge)

`POST /api/issues/:id/background/register`: registrar los antecedentes que ya tiene el grupo de una issue de mi mesa, después de la recurrencia. Mira en Remedy, al momento, su grupo (su padre y las hijas de esa padre) y sus incidencias, y deja la nota [ANTECEDENTES] con las resueltas o cerradas («Antecedentes del grupo de INC1: INC1 (resuelta el 20/11/2026), INC2 (cerrada el 01/12/2026).»), en SIA y en Remedy.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id, remedy, warning? }` | Anotados |
| 409 «Primero, la recurrencia: relaciónala o marca «Sin recurrencia».» | La recurrencia no está hecha |
| 409 «Su grupo no tiene incidencias resueltas ni cerradas: búscalos.» | No tiene grupo, sin Remedy o nada de su grupo está resuelto |
| 403 «Solo puedes anotar los antecedentes de tus incidencias.» | No es de mi mesa |
| 404 | El id no es el de una issue o no está en la foto |
| Estado de la base o de Remedy | Lo rechazan, con su motivo |

## Cómo se invoca

`rutaRegistrarAntecedentes({ foto, platform, enRemedy, lectura })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/background/register`. Lo hace `registrarAntecedentes` (`ayudantes-registrar.js`) con la nota de `ayudantes.js` (puro).

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes` y `platform_add_issue_note`), con el JWT de quien llama.
- Compartido de incidencias: la issue mía con sus notas, la recurrencia hecha y los de su grupo (`compartido/relaciones.js`), cada una en la nota (`compartido/ayudantes-relaciones.js`, `hechaTexto`), dejar la nota (`compartido/nota-de-sia.js`) y la forma del id.
- Compartido global: `shared/http.js` y `shared/con-estado.js`.
- Solo en las pruebas: los ayudantes y constantes de `compartido/pruebas/` y el arnés de sus e2e.

Sus ayudantes llevan unitarias y mutantes.

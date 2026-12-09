# anotar-sin-antecedentes (bridge)

`POST /api/issues/:id/background/none { days }`: «Sin antecedentes» en una issue de mi mesa, después de la recurrencia. Deja la nota [ANTECEDENTES] que dice que no hay resueltas o cerradas del mismo problema por los filtros del método en el periodo buscado («… en el centro BR (100297) en el último mes.»; `days`: 7, 30 o 90, y otro o ninguno, 90), en SIA y en Remedy. Es una de las notas que solo deja SIA.

| Respuesta | Cuándo |
|---|---|
| 200 `{ id, remedy, warning? }` | Anotada |
| 409 «Primero, la recurrencia: relaciónala o marca «Sin recurrencia».» | La recurrencia no está hecha |
| 403 «Solo puedes anotar los antecedentes de tus incidencias.» | No es de mi mesa |
| 404 | El id no es el de una issue o no está en la foto |
| Estado de la base | La base lo rechaza, con su motivo |

## Cómo se invoca

`rutaAnotarSinAntecedentes({ foto, platform, enRemedy })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/background/none`. Lo hace `anotarSinAntecedentes` (`ayudantes-anotar.js`) con la nota de `ayudantes.js` (puro) y el texto de cada periodo (`constantes.js`).

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes` y `platform_add_issue_note`), con el JWT de quien llama.
- Compartido de incidencias: la issue mía con sus notas y la recurrencia hecha (`compartido/relaciones.js`), dónde se buscó, el periodo y el nombre de los centros (`compartido/ayudantes-relaciones.js`), dejar la nota (`compartido/nota-de-sia.js`) y la forma del id.
- Compartido global: `shared/http.js`.
- Solo en las pruebas: los ayudantes y constantes de `compartido/pruebas/` y el arnés de sus e2e.

Sus ayudantes llevan unitarias y mutantes.

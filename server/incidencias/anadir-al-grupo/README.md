# anadir-al-grupo (bridge)

`POST /api/issues/:id/recurrence/add { children }`: añadir incidencias al grupo de una issue que ya está en uno (sea la padre o una hija), desde el asistente de recurrencia. Las marcadas pasan a ser hijas de la padre del grupo, como al vincular: cada una pasa a quien tiene la padre (si nadie la tiene, la padre y ellas pasan a quien añade), con la nota [RECURRENCIA] «Recurrente con {padre} ({su texto}), que está escalada en {Jira} / no está escalada.» y la [ANTECEDENTES] con los últimos antecedentes de la padre (la nota de SIA o, si no, la de Remedy; sin ninguna, «Sin antecedentes.»; recortada a 4.000 caracteres), todo en la misma operación de la base.

Solo se añaden las sueltas del mismo módulo de la issue (abiertas y fuera de cualquier familia, las mismas que ofrece el asistente), sin repetir y hasta 50 de una vez, a un grupo cuya padre siga abierta. La issue tiene que ser de quien llama: lo comprueba la base.

| Respuesta | Cuándo |
|---|---|
| 200 `{ holder, parent, added, family }` | Añadidas: quién las tiene, la padre del grupo, las añadidas y la familia como queda |
| 400 «Esta incidencia no está en un grupo.» | La issue no está en ninguna familia con hijas |
| 400 «La padre del grupo ya no está abierta: no admite más incidencias.» | La padre ya está resuelta o cerrada |
| 400 «Marca al menos una incidencia para añadir al grupo.» | Sin marcadas, o lo enviado no es una lista |
| 400 «Como mucho se añaden 50 incidencias de una vez.» | Más de 50 |
| 400 «Una de las marcadas ya no se puede añadir: vuelve a buscar.» | Una repetida o que ya no es suelta del mismo módulo |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (403 «Esa issue no es tuya.»; «Una de ellas ya está en una familia.»); 503 si no responde |

## Cómo se invoca

`rutaAnadirAlGrupo({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/add`. La usa el asistente [buscar-recurrencia](../../../web/src/incidencias/buscar-recurrencia/) de la web, en su paso «Añadir al grupo».

## De qué depende

- La base de la instancia (`platform_issue_links`, `platform_issue_claims`, `platform_issue_notes` de la padre, `platform_add_to_group` y, para la familia, `platform_issue_backgrounds`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`), las candidatas y el grupo (`compartido/candidatas.js`), la familia como queda (`compartido/leer-familia.js`), los orígenes de cada issue para la base (`compartido/origen.js`, `origenesDe`), qué nota es del método (`compartido/ayudantes-notas.js` y `compartido/notas-del-metodo.js`), los estados abiertos (`compartido/constantes.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa, que guarda las relaciones mientras corre).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes.js`: qué falla al añadir; `ayudantes-notas.js`: la nota de recurrencia, los antecedentes de la padre y su recorte, la misma regla que [vincular-a-grupo](../vincular-a-grupo/), en su propia copia porque solo la usan las dos) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e añade dos sueltas a un grupo y lee la familia desde una de ellas.

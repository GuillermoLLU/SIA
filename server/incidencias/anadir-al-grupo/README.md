# anadir-al-grupo (bridge)

`POST /api/issues/:id/recurrence/add { children }`: añadir incidencias al grupo de una issue que ya está en uno en Remedy (sea la padre o una hija), desde el asistente de recurrencia. Las marcadas serán hijas de la padre del grupo, como al vincular.

Las relaciones viven solo en Remedy y SIA aún no escribe allí, así que no las guarda: con las funciones de siempre de la base, una detrás de otra, si nadie tiene la padre la coge quien añade, cada marcada pasa a quien tiene la padre (si hace falta, primero la coge quien añade y luego se la traspasa con el motivo «Recurrencia: pasa con su padre {padre}.») y queda en cada una la nota [RECURRENCIA] «Recurrente con {padre} ({su texto}), que está escalada en {Jira} / no está escalada.» y la [ANTECEDENTES] con los últimos antecedentes de la padre (la nota de SIA o, si no, la de Remedy; sin ninguna, «Sin antecedentes.»; recortada a 4.000 caracteres).

Solo se añaden las sueltas del mismo módulo de la issue (abiertas y fuera de cualquier familia, las mismas que ofrece el asistente), sin repetir y hasta 50 de una vez, a un grupo cuya padre siga abierta. La issue tiene que ser de quien llama.

| Respuesta | Cuándo |
|---|---|
| 200 `{ holder, parent, added, family, remedy }` | Añadidas en SIA: quién las tiene, la padre del grupo, las añadidas, la familia como sigue en Remedy y las relaciones que faltan allí (una `{ parent, child }` por añadida) |
| 403 «Esa issue no es tuya.» | Quien llama no la tiene en SIA ni es su responsable en Remedy |
| 400 «Esta incidencia no está en un grupo.» | La issue no está en ninguna familia de Remedy |
| 400 «La padre del grupo ya no está abierta: no admite más incidencias.» | La padre ya está resuelta o cerrada |
| 400 «Marca al menos una incidencia para añadir al grupo.» | Sin marcadas, o lo enviado no es una lista |
| 400 «Como mucho se añaden 50 incidencias de una vez.» | Más de 50 |
| 400 «Una de las marcadas ya no se puede añadir: vuelve a buscar.» | Una repetida o que ya no es suelta del mismo módulo |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (que quien recibe no conoce su origen); 503 si no responde |

## Cómo se invoca

`rutaAnadirAlGrupo({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/add`. La usa el asistente [anadir-al-grupo](../../../web/src/incidencias/anadir-al-grupo/) de la web.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes` de la padre, `platform_claim_next_issue`, `platform_take_issue`, `platform_transfer_issue` y `platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama. No es todo o nada: si una llamada falla, las de antes quedan hechas.
- Compartido de incidencias: la foto (`compartido/foto.js`), si la issue es de quien llama (`compartido/es-mia.js`), las candidatas y el grupo (`compartido/candidatas.js`), la familia (`compartido/familia.js`), las llamadas de notas y traspasos y quién tiene cada issue (`compartido/llamadas.js`), hacerlas una detrás de otra (`compartido/en-orden.js`), los orígenes de cada issue para la base (`compartido/origen.js`, `origenesDe`), qué nota es del método (`compartido/ayudantes-notas.js` y `compartido/notas-del-metodo.js`) y los estados abiertos, la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa, que apunta a qué funciones se llama).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La lógica pura (`ayudantes.js`: qué falla al añadir; `ayudantes-notas.js`: la nota de recurrencia, los antecedentes de la padre, su recorte y el motivo del traspaso, la misma regla que [vincular-a-grupo](../vincular-a-grupo/), en su propia copia porque solo la usan las dos) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e añade dos sueltas a un grupo y comprueba los traspasos y las relaciones que faltan en Remedy.

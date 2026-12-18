# vincular-a-grupo (bridge)

`POST /api/issues/:id/recurrence/join { parent }`: el paso 1 del asistente de recurrencia. Vincula la issue de quien llama a un grupo que ya existe en Remedy: la padre tiene que ser una de las padres abiertas de la foto, de cualquier módulo y centro ([buscar-recurrencia](../buscar-recurrencia/)), y la issue no puede estar ya en una familia.

Las relaciones viven solo en Remedy (el campo `related` de la foto) y SIA aún no escribe allí, así que no guarda la relación: hace con las funciones de siempre de la base lo que le toca a SIA y devuelve la relación que hay que establecer a mano en Remedy. Una detrás de otra:

- si nadie tiene la padre en SIA, la coge quien vincula (`platform_claim_next_issue`);
- la issue pasa a quien tiene la padre, con el motivo «Recurrencia: pasa con su padre {padre}.» (`platform_transfer_issue`; si es la misma persona, no se toca);
- quedan en la issue la nota [RECURRENCIA] («Recurrente con {padre} ({texto}), que está escalada en {Jira}» o «que no está escalada») y la nota [ANTECEDENTES] con los de la padre: su última nota de antecedentes de SIA, si no la de Remedy, y si no, «Sin antecedentes.»; si pasa de 4.000 caracteres, se corta con el aviso de dónde sigue (`platform_add_issue_note`).

Da quién la tiene ahora (`holder`), la padre (`parent`), la familia de la issue, que sigue como en Remedy (`family`), y la relación que falta en Remedy (`remedy`: `[{ parent, child }]`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ holder, parent, family, remedy }` | Vinculada en SIA |
| 403 «Esa issue no es tuya.» | Quien llama no la tiene en SIA ni es su responsable en Remedy |
| 400 «Esa incidencia ya está en una familia.» | La issue ya es padre o hija en Remedy |
| 400 «Esa padre ya no se puede vincular: vuelve a buscar.» | Sin padre, o una que no está entre las padres abiertas de la foto |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (que quien recibe no conoce su origen); 503 si no responde |

## Cómo se invoca

`rutaVincularAGrupo({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/join`.

## De qué depende

- La base de la instancia (`platform_issue_claims`, `platform_issue_notes` de la padre, `platform_claim_next_issue`, `platform_take_issue`, `platform_transfer_issue` y `platform_add_issue_note`), por el cliente que le pasa la composición, con el JWT de quien llama. No es todo o nada: si una llamada falla, las de antes quedan hechas.
- Compartido de incidencias: la foto (`compartido/foto.js`), si la issue es de quien llama (`compartido/es-mia.js`), las candidatas (`compartido/candidatas.js`), la familia (`compartido/familia.js`), las llamadas de notas y traspasos y quién tiene cada issue (`compartido/llamadas.js`), hacerlas una detrás de otra (`compartido/en-orden.js`), los orígenes de cada issue para la base (`compartido/origen.js`, `origenesDe`), qué nota es del método (`compartido/ayudantes-notas.js` y `compartido/notas-del-metodo.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`, `LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa, que apunta a qué funciones se llama).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La nota de recurrencia, los antecedentes de la padre, su recorte y el motivo del traspaso los lleva igual [anadir-al-grupo](../anadir-al-grupo/), con su copia, porque solo los usan las dos.

La lógica pura (`ayudantes.js`: la nota de recurrencia, los antecedentes de la padre, el corte y el motivo) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e vincula y comprueba las llamadas y la relación que falta en Remedy.

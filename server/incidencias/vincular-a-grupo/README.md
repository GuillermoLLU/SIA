# vincular-a-grupo (bridge)

`POST /api/issues/:id/recurrence/join { parent }`: el paso 1 del asistente de recurrencia. Vincula la issue a un grupo existente: pasa a ser hija de la padre, que tiene que ser una de las padres abiertas de la foto, de cualquier módulo y centro ([buscar-recurrencia](../buscar-recurrencia/)). En la misma operación de la base:

- se traspasa a quien tiene la padre en SIA; si nadie la tiene, la padre se asigna a quien vincula;
- quedan la nota [RECURRENCIA] («Recurrente con {padre} ({texto}), que está escalada en {Jira}» o «que no está escalada») y la nota [ANTECEDENTES] con los de la padre: su última nota de antecedentes de SIA, si no la de Remedy, y si no, «Sin antecedentes.»; si pasa de 4.000 caracteres, se corta con el aviso de dónde sigue.

Da quién la tiene ahora (`holder`), la padre (`parent`) y la familia como queda (`family`, con los antecedentes del grupo). El estado en Remedy y la unión al escalado de Jira quedan pendientes hasta conectarlos.

| Respuesta | Cuándo |
|---|---|
| 200 `{ holder, parent, family }` | Vinculada |
| 400 «Esa padre ya no se puede vincular: vuelve a buscar.» | Sin padre, o una que no está entre las padres abiertas de la foto |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» / «Esa incidencia ya no está en la foto.» | El id no es el de una issue, o ya no está en la foto |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo (403 «Esa issue no es tuya.»; «Esa incidencia ya está en una familia.»; que quien recibe no conoce su origen); 503 si no responde |

## Cómo se invoca

`rutaVincularAGrupo({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/recurrence/join`.

## De qué depende

- La base de la instancia (`platform_issue_links`, `platform_issue_claims`, `platform_issue_notes` de la padre, `platform_join_recurrence` y, para la familia, `platform_issue_backgrounds`), por el cliente que le pasa la composición, con el JWT de quien llama. La base comprueba que la issue es de quien llama y que ni ella ni la padre son hijas, y lo hace todo o nada.
- Compartido de incidencias: la foto (`compartido/foto.js`), las candidatas (`compartido/candidatas.js`), la familia como queda (`compartido/leer-familia.js`), los orígenes de cada issue para la base (`compartido/origen.js`, `origenesDe`), qué nota es del método (`compartido/ayudantes-notas.js` y `compartido/notas-del-metodo.js`) y la forma del id y sus avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`QUIEN_RECIBE`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, con la instancia falsa, que guarda las relaciones mientras corre).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

La nota de recurrencia, los antecedentes de la padre y su recorte los lleva igual [anadir-al-grupo](../anadir-al-grupo/), con su copia, porque solo los usan las dos.

La lógica pura (`ayudantes.js`: la nota de recurrencia, los antecedentes de la padre, el corte y los orígenes) lleva unitarias y mutantes; la ruta, unitarias con la base falsa, y el e2e vincula y lee la familia desde la padre.

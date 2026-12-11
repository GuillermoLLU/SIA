# traspasar-varias (bridge)

`POST /api/issues/transfer { ids, to, comment }`: traspasa de una vez varias issues propias a un compañero de Issues, con el mismo motivo. Es la mitad del bridge de [traspasar-varias](../../../web/src/incidencias/traspasar-varias/) de la web.

Recibe la lista entera y traspasa cada issue en la base, una a una, en el orden en que llegan y una sola vez aunque se repita. Lo hace la base con el origen de cada issue de la foto, que solo la deja pasar a quien tiene ese conocimiento. Si la base no deja traspasar alguna, sigue con las demás. Una vez recibida la petición, termina todas aunque quien la pidió se vaya (recargue o cierre la página): así nunca queda el traspaso a medias.

| Respuesta | Cuándo |
|---|---|
| 200 `{ results: [{ id }, { id, error }] }` | Cada issue, con el motivo de la base si no la dejó traspasar |
| 400 «Marca al menos una issue.» | `ids` no es una lista o está vacía |
| 400 «Como mucho 100 issues de una vez.» | `ids` trae más de 100 |
| 400 «Alguna de las marcadas no es una issue.» | Algún id no es de una issue (`INC` y cifras) |
| 400 «Elige a qué compañero traspasarlas.» | `to` no es un id de persona |
| 400 «Escribe el motivo del traspaso.» | Sin motivo, o solo con espacios |
| 400 «El motivo admite hasta 4.000 caracteres.» | El motivo, sin los espacios de alrededor, pasa de 4000 caracteres |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaTraspasarVarias({ foto, platform })`, desde `server/index.js`, que le pasa `POST /api/issues/transfer`.

## De qué depende

- La base de la instancia (`platform_transfer_issue`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la forma del id (`compartido/constantes.js`), el origen para la base (`compartido/origen.js`) y si un texto tiene algo escrito (`compartido/con-texto.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`LUIS`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

Qué es una lista de issues válida y no repetir ninguna (`ayudantes.js`) es igual que en [anotar-varias](../anotar-varias/): solo lo usan las dos, así que cada una lleva su copia; también los ayudantes de prueba para cortar la petición a mitad (`pruebas/ayudantes.js`: `lenta`, `pedirYCortar` y `esperarA`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: lo que pide, con sus límites, y no repetir), con mutantes (`mutantes.js`); la ruta con una base falsa y dos issues en la foto (`rutas.test.js`, que la sirve con `servirCon` de `pruebas/ayudantes.js`: traspasar cada una, un fallo a medias, quien pide se va a mitad y lo que no llega a la base); y el e2e, que traspasa dos issues con el bridge arrancado.

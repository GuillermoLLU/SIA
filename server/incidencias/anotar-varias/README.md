# anotar-varias (bridge)

`POST /api/issues/notes { ids, body }`: deja la misma nota interna en varias issues de una vez. La usa [traspasar-varias](../../../web/src/incidencias/traspasar-varias/) de la web para el traspaso a otro equipo («Traspasada a Maestros: motivo»), que de momento solo queda como nota en Seguimiento.

Recibe la lista entera y anota cada issue en la base, una a una, en el orden en que llegan y una sola vez aunque se repita. Si la base no deja anotar alguna, sigue con las demás. Una vez recibida la petición, termina todas aunque quien la pidió se vaya (recargue o cierre la página).

| Respuesta | Cuándo |
|---|---|
| 200 `{ results: [{ id }, { id, error }] }` | Cada issue, con el motivo de la base si no la dejó anotar |
| 400 «Marca al menos una issue.» | `ids` no es una lista o está vacía |
| 400 «Como mucho 100 issues de una vez.» | `ids` trae más de 100 |
| 400 «Alguna de las marcadas no es una issue.» | Algún id no es de una issue (`INC` y cifras) |
| 400 «Escribe la nota.» | Sin nota, o solo con espacios |
| 400 «La nota admite hasta 4.000 caracteres.» | La nota, sin los espacios de alrededor, pasa de 4000 caracteres |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |

## Cómo se invoca

`rutaAnotarVarias(platform)`, desde `server/index.js`, que le pasa `POST /api/issues/notes`.

## De qué depende

- La base de la instancia (`platform_add_issue_note`, con la nota interna y sin etiqueta), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la forma del id (`compartido/constantes.js`) y si un texto tiene algo escrito (`compartido/con-texto.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`issue`, `plataformaFalsa`, `servirComo`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`) y `shared/pruebas/constantes.js` (`E2E`).

Qué es una lista de issues válida y no repetir ninguna (`ayudantes.js`) es igual que en [traspasar-varias](../traspasar-varias/): solo lo usan las dos, así que cada una lleva su copia; también los ayudantes de prueba para cortar la petición a mitad (`pruebas/ayudantes.js`: `lenta`, `pedirYCortar` y `esperarA`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: lo que pide, con sus límites, y no repetir), con mutantes (`mutantes.js`); la ruta con una base falsa (`rutas.test.js`: anotar cada una, un fallo a medias, quien pide se va a mitad y lo que no llega a la base); y el e2e, que anota dos issues con el bridge arrancado.

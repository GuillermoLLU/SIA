# categorizar-issue (bridge)

`PUT /api/issues/:id/categorization { title, product: [4], operational: [1] }`: guarda en Remedy el título y la categorización que se eligen en la pestaña Categorización de una issue de quien llama (su responsable en Remedy o cogida por él en SIA). El título va al resumen de Remedy detrás de su base y « - » (sin título, solo la base); la categorización de producto (niveles 1 a 3 y nombre de producto) y la operacional (una sola categoría, que Remedy guarda en su nivel 3), en sus campos, y lo vacío como vacío.

Todo se vuelve a comprobar contra el catálogo de Remedy del tipo de ticket, como la web: cada nivel que tiene opciones con lo elegido en los anteriores es obligatorio y tiene que ser una de ellas, y uno sin opciones va vacío (el nombre de producto simulado `GESTION` cuenta como opción de cada producto); una operacional de petición solo vale en una petición de servicio. BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3, con la etiqueta ITD; no hay bug sin ella ni sin su ticket en el número de proveedor. En un bug escalado (las tres cosas) solo vale ella; en cualquier otra issue no está en su catálogo, así que una que la tenga sin estar escalada la da por falta y hay que elegir otra. El título tiene que caber en los 100 caracteres del resumen.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Guardada en Remedy |
| 400 «La categorización no es válida.» | No es un objeto, o `product` no es una lista de 4 u `operational` de 1 |
| 400 «BUG DEL SISTEMA no se elige a mano: …» / «Es un bug escalado (BUG DEL SISTEMA): su categoría operacional no se cambia a mano.» | Se elige BUG DEL SISTEMA sin estar escalada a un N3, o se cambia la de un bug escalado |
| 400 «Falta por cubrir: …» | Faltan niveles o no valen, que se dicen todos |
| 400 «El título no cabe: como mucho N caracteres.» | El título es largo para el resumen |
| 404 «No existe.» | El id no es el de una issue |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 403 «Solo puedes categorizar tus incidencias.» | No es suya |
| 409 «La categorización se guarda en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.» | Sin Remedy (con el CSV) |
| Estado de Remedy | Remedy no lee sus catálogos o no acepta el cambio, con su motivo |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaCategorizarIssue({ foto, platform, catalogos, enRemedy })`, desde `server/index.js`, que le pasa `PUT /api/issues/:id/categorization`. Lo hace `categorizarIssue` (`ayudantes-categorizar.js`), con la E/S que le llega; lo que llega y los valores de Remedy, `ayudantes.js`.

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`), los catálogos y la escritura en Remedy (`compartido/remedy.js`, `catalogosDeRemedy` y `escrituraEnRemedy`; todo se lo da la composición), las reglas de la categorización (`compartido/ayudantes-categorizacion.js` y `compartido/constantes-categorizacion.js`), si es suya (`compartido/ayudantes-mia.js`), si lo que llega es un objeto (`compartido/es-objeto.js`) y la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`enRemedyFalso`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`CATALOGO`, `QUIEN`, `RESUMEN`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Lo que la pestaña enseña lo da [ver-categorizacion](../ver-categorizacion/). Las unitarias de `ayudantes.js` y `ayudantes-categorizar.js` llevan sus mutantes (`pruebas/mutantes.js`).

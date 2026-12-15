# resolver-issue (bridge)

`POST /api/issues/:id/resolve { note, what, how, prevent, category, unanalyzed, lang, step }`: confirmar Resolver. Solo sobre una issue de la foto que sea de quien llama (su responsable en Remedy o cogida por él en SIA) y aún abierta (Asignada, En curso o Pendiente): la web lo enseña así, pero el bridge no se fía de lo que le llegue (`compartido/resoluble.js`). Comprueba otra vez lo que no puede faltar, aunque se salte el paso de la pantalla: las notas del método, en Remedy o en las notas internas o públicas del equipo en SIA (de cada etiqueta, la más reciente), la categoría de cierre, que sea de la lista de su tipo de ticket, con NO ANALIZADA el motivo (que al ir a analizar ya no había logs, o que no hay trazas y ya no se reproduce), y los cuatro textos (la nota interna de resolución; si ya está la de resolución y no se escribe otra, vale esa). La categoría que trae Remedy no cuenta: la de cierre se elige siempre en Resolver. Si cumple, apunta en la BBDD local la categoría de cierre confirmada (la última, si se resuelve otra vez), que enseña Detalle como tipo de incidencia, y el borrador deja de hacer falta y se borra con sus imágenes; si no se puede borrar, se queda, sin impedir resolver. Aún no sale nada hacia Remedy (falta SIGLO).

Lo que llega se valida y lo que no cuadra se rechaza en vez de arreglarlo: un objeto con los cuatro textos (lo que falta, vacío), de hasta 20.000 caracteres cada uno, la categoría de cierre (un texto; vacía si no se dice), el motivo de NO ANALIZADA (`sin-logs` o `sin-trazas`, tal cual; vacío si no se dice), el idioma de la nota externa (`es` o `en`, `es` si no se dice) y el paso del 1 al 5 (el 1 si no se dice).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, sent: false }` | Resuelta, aún sin enviar a Remedy |
| 400 «El borrador no es válido.» | No es un objeto, un texto no es texto o el paso no es del 1 al 5 |
| 400 «Un texto pasa de 20.000 caracteres.» | Algún texto pasa de 20.000 |
| 400 «Ese idioma no está.» | Otro idioma |
| 400 «Esa categoría no está en la lista de este ticket.» | Una categoría que no es de la lista de su tipo de ticket |
| 400 «Ese motivo no está en la lista.» | Un motivo de NO ANALIZADA que no es uno de los dos |
| 400 «Falta: Por qué no se analizó» | NO ANALIZADA sin su motivo |
| 400 «Falta: …» | Falta la categoría de cierre (la primera) o uno de los cuatro textos, que se dice |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes resolver tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta incidencia ya está resuelta o cerrada.» | Ya no está abierta |
| 409 «Para escribir la nota de cierre faltan las notas: …» | Faltan notas del método, que se dicen |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaResolverIssue({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `POST /api/issues/:id/resolve`.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_issue_notes`, las notas del equipo de la issue), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede resolver (`compartido/resoluble.js`), las notas del método (`compartido/notas-del-metodo.js`), cómo se juntan con ellas las del equipo (`compartido/notas-del-equipo.js`, `conLasDelEquipo`), si un texto tiene algo escrito (`compartido/con-texto.js`), si lo que llega es un objeto (`compartido/es-objeto.js`), las categorías de cierre de su tipo (`compartido/categorias.js`, `categoriasPara` y `comprobarCategoria`, y `compartido/constantes-categorias.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Cómo se validan los campos de Resolver (`ayudantes-campos.js` y sus constantes) está duplicado en [guardar-borrador-de-resolver](../guardar-borrador-de-resolver/): solo lo usan las dos.

NO ANALIZADA (`SIN_ANALIZAR`, en `constantes.js`) la lleva también [sugerir-categoria](../sugerir-categoria/): solo la usan las dos, así que cada una lleva la suya.

La tabla de las categorías confirmadas al resolver (`resolved_categories`, en la BBDD local de borradores) la crea, si no está, cada una de las dos que la usan: [resolver-issue](../resolver-issue/), que la escribe, y [ver-issue](../ver-issue/), que la lee; cada una lleva su copia (`TABLA_DE_CIERRES`, en `constantes.js`).

# guardar-borrador-de-resolver (bridge)

`PUT /api/issues/:id/draft { note, what, how, prevent, category, unanalyzed, suggested, why, lang, step }`: guarda lo que el técnico lleva escrito en Resolver, la categoría de cierre elegida, el motivo de NO ANALIZADA (`sin-logs` o `sin-trazas`), la categoría que propuso SIA (`suggested`, de la lista de su ticket o vacía) y su porqué (`why`), el idioma de la nota externa y el paso en el que se quedó, y dice cuándo. Uno por persona e issue; guardar otra vez lo cambia. Solo sobre una issue de la foto que sea de quien llama (su responsable en Remedy o cogida por él en SIA) y aún abierta (Asignada, En curso o Pendiente): la web lo enseña así, pero el bridge no se fía de lo que le llegue (`compartido/resoluble.js`). Lo que llega se valida como al confirmar ([resolver-issue](../resolver-issue/)), antes de mirar la issue; la categoría y la propuesta, que sean de la lista de su tipo de ticket, ya con la issue.

| Respuesta | Cuándo |
|---|---|
| 200 `{ at }` | Guardado |
| 400 «El borrador no es válido.» / «Un texto pasa de 20.000 caracteres.» / «Ese idioma no está.» / «Ese motivo no está en la lista.» / «Esa categoría no está en la lista de este ticket.» | Lo que llega no vale |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes resolver tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta incidencia ya está resuelta o cerrada.» | Ya no está abierta |
| 503 «La BBDD local de borradores no está disponible.» | No se pudo abrir la BBDD al arrancar |
| 503 «No se ha podido guardar en la BBDD local de borradores.» | La BBDD falla al guardar |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaGuardarBorradorDeResolver({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `PUT /api/issues/:id/draft`.

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede resolver (`compartido/resoluble.js`), si lo que llega es un objeto (`compartido/es-objeto.js`), las categorías de cierre de su tipo (`compartido/categorias.js`, `categoriasPara` y `comprobarCategoria`, y `compartido/constantes-categorias.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Cómo se validan los campos de Resolver (`ayudantes-campos.js` y sus constantes) está duplicado en [resolver-issue](../resolver-issue/): solo lo usan las dos.

# guardar-borrador-de-escalar (bridge)

`PUT /api/issues/:id/escalate/draft { mode, …, step }`: guarda lo que el técnico lleva escrito en Escalar y el paso en el que va, y dice cuándo. Uno por persona e issue; guardar otra vez lo cambia. Solo sobre una issue de la foto que sea de quien llama y que se esté trabajando (Asignada o En curso) o ya Resuelta, por la causa raíz; una Pendiente ya espera a un tercero (`compartido/escalable.js`). Lo que llega se valida como al confirmar ([escalar-issue](../escalar-issue/)), antes de mirar la issue.

| Respuesta | Cuándo |
|---|---|
| 200 `{ at }` | Guardado |
| 400 «El borrador no es válido.» / «Un texto pasa de 20.000 caracteres.» | Lo que llega no vale |
| 400 «Lo enviado no es JSON válido.» | El cuerpo no es JSON |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes escalar tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta issue ya espera a un tercero o está cerrada.» | Está Pendiente, Cerrada o Cancelada |
| 503 «La BBDD local de borradores no está disponible.» / «No se ha podido guardar …» | Sin BBDD o si falla al guardar |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaGuardarBorradorDeEscalar({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `PUT /api/issues/:id/escalate/draft`.

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede escalar (`compartido/escalable.js`), si lo que llega es un objeto (`compartido/es-objeto.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Cómo se validan los campos de Escalar (`ayudantes-campos.js` y sus constantes) está duplicado en [escalar-issue](../escalar-issue/): solo lo usan las dos.

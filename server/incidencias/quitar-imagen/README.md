# quitar-imagen (bridge)

`DELETE /api/issues/:id/draft/file/:n`: quita la imagen `n` del borrador de Resolver y dice cuándo cambió. Quitar una que no hay no toca el borrador: dice su hora de antes, o nada si no hay borrador. Solo sobre una issue de la foto que sea de quien llama (su responsable en Remedy o cogida por él en SIA) y aún abierta (Asignada, En curso o Pendiente): la web lo enseña así, pero el bridge no se fía de lo que le llegue (`compartido/resoluble.js`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ at }` | Quitada, o no estaba |
| 404 «no encontrado» | `n` no es un número mayor que 0 |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes resolver tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta incidencia ya está resuelta o cerrada.» | Ya no está abierta |
| 503 «La BBDD local de borradores no está disponible.» / «No se ha podido guardar …» | Sin BBDD o si falla |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaQuitarImagen({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `DELETE /api/issues/:id/draft/file/:n`.

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede resolver (`compartido/resoluble.js`) y la forma del id y los avisos (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA` y `PNG`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

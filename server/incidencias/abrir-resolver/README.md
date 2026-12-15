# abrir-resolver (bridge)

`GET /api/issues/:id/resolve`: abrir Resolver. Dice lo que el técnico ya escribió en las notas de Remedy o en las notas del equipo en SIA, para no pedírselo dos veces, y lo que la auditoría de calidad mira y aún falta (`check`), da la lista cerrada de categorías de cierre (`categories`, con su id y su texto), de la que se elige una para resolver, y da su borrador (`draft`), o `null`. Solo sobre una issue de la foto que sea de quien llama (su responsable en Remedy o cogida por él en SIA) y aún abierta (Asignada, En curso o Pendiente): la web lo enseña así, pero el bridge no se fía de lo que le llegue (`compartido/resoluble.js`).

En `check`: las notas del método por orden (situación inicial; en una crítica, la evaluación de mayor incidente; recurrencia, antecedentes, análisis, diagnóstico y resolución y, en una crítica, servicio restablecido), cada una con la última de su etiqueta, con o sin tilde, sea de Remedy o del equipo; lo que falta para escribir la nota de cierre (esas notas, salvo la de resolución; la categoría que trae Remedy no cuenta, porque la de cierre se elige siempre en Resolver); con qué empieza «¿Qué ha ocurrido?» (el último diagnóstico) y «¿Cómo se ha resuelto?» (la última resolución), con de dónde sale; la nota de resolución si ya está escrita, y, si tiene ticket de proveedor, el aviso de que hay que decirle que se ha resuelto.

Las notas del equipo cuentan si son internas o públicas y llevan etiqueta; una privada no, porque no la ve el equipo. Se ponen entre las de Remedy por su hora, pasada a la de este ordenador y al minuto como las de Remedy (`compartido/notas-del-equipo.js`), así que de cada etiqueta vale la más reciente, venga de donde venga.

Las categorías de cierre (`categories`) son las de su tipo de ticket, con su nombre de Remedy como id y como texto: a una petición (`USER_SERVICE_REQUEST`), las de petición; a cualquier otro tipo, las de incidencia. Da también los dos motivos de NO ANALIZADA (`reasons`) y la categorización de producto que trae de Remedy (`product`), que de momento solo se ve.

El borrador es una ayuda: si no hay BBDD de borradores o falla, Resolver se abre sin él. Un borrador de antes del idioma, del paso, de la categoría, del motivo o de la propuesta de SIA va en español, en el paso 1, sin categoría, sin motivo y sin propuesta. Una categoría o una propuesta guardadas que no están en la lista de su ticket (por ejemplo, una de las provisionales de antes) se descartan. La propuesta (`suggested`) y su porqué (`why`) vuelven con el borrador para que Resolver siga marcando como sugerida la categoría mientras sea esa.

| Respuesta | Cuándo |
|---|---|
| 200 `{ check, categories, reasons, product, draft }` | Es suya y está abierta |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes resolver tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta incidencia ya está resuelta o cerrada.» | Ya no está abierta |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAbrirResolver({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/resolve`.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_issue_notes`, las notas del equipo de la issue), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede resolver (`compartido/resoluble.js`), las notas del método (`compartido/notas-del-metodo.js`), cómo se juntan con ellas las del equipo (`compartido/notas-del-equipo.js`, `conLasDelEquipo`), las categorías de cierre de su tipo (`compartido/categorias.js`, `categoriasPara` y `comprobarCategoria`, y `compartido/constantes-categorias.js`) y la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Lo que falta para la nota de cierre se decide también en [resolver-issue](../resolver-issue/), que lo vuelve a comprobar al enviar: cada una lleva lo suyo.

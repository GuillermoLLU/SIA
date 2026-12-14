# abrir-escalar (bridge)

`GET /api/issues/:id/escalate`: abrir Escalar. Sin análisis no hay motivo para escalar (la auditoría resta 3 puntos), así que dice las notas del método que lo dejan escrito, en Remedy o en las notas del equipo en SIA, y las que faltan (`check`: situación inicial; en una crítica, la evaluación de mayor incidente; recurrencia, antecedentes y análisis, cada una con la última de su etiqueta; el diagnóstico no, porque a veces se escala justo porque no se llega a él), con el análisis, con el que empieza el motivo, y los antecedentes; y da su borrador (`draft`), o `null`. Las notas del equipo cuentan si son internas o públicas y llevan etiqueta; una privada no, porque no la ve el equipo. Se ponen entre las de Remedy por su hora, pasada a la de este ordenador y al minuto como las de Remedy (`compartido/notas-del-equipo.js`), así que de cada etiqueta vale la más reciente, venga de donde venga.

Solo sobre una issue de la foto que sea de quien llama y que se esté trabajando (Asignada o En curso) o ya Resuelta, por la causa raíz; una Pendiente ya espera a un tercero (`compartido/escalable.js`). Si no hay BBDD de borradores o falla, Escalar se abre sin él.

| Respuesta | Cuándo |
|---|---|
| 200 `{ check, draft }` | Es suya y se puede escalar |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes escalar tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta issue ya espera a un tercero o está cerrada.» | Está Pendiente, Cerrada o Cancelada |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAbrirEscalar({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `GET /api/issues/:id/escalate`.

## De qué depende

- La base de la instancia (`platform_issue_claims` y `platform_issue_notes`, las notas del equipo de la issue), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede escalar (`compartido/escalable.js`), las notas del método (`compartido/notas-del-metodo.js`), cómo se juntan con ellas las del equipo (`compartido/notas-del-equipo.js`, `conLasDelEquipo`) y la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Las notas que pide Escalar se comprueban también en [escalar-issue](../escalar-issue/) al enviar: cada una lleva lo suyo.

# ver-relacionadas (web)

La pestaña Relacionadas de la pantalla de trabajo de una issue:

- **Enlazadas en Remedy:** las issues que Remedy tiene relacionadas con ella, cada una en su caja; solo si las trae.
- **Del mismo centro:** cuántas hay y una fila por cada otra issue abierta del mismo centro, con su criticidad, su centro, su origen (SGA o SISU), la marca de traspasada con quién, cuándo y por qué, cuánto hace que entró y su texto. Sin ninguna, lo dice.
- **Parecidas:** el hueco de las incidencias de otros centros con el mismo problema y cómo se resolvieron, aún por conectar.

## Cómo se invoca

`relacionadasHtml(issue, delMismoCentro, ahora)` devuelve el contenido de la pestaña. La composición (`web/src/main.js`) se la da tal cual a la mesa (`web/src/issues/issues-view.js`, aún sin migrar), porque no usa el bridge ni escucha nada; la mesa se la pasa a [abrir-la-issue](../abrir-la-issue/), que la llama al abrir una issue con las del mismo centro que le da el bridge, y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta lo que devuelve dentro del panel de la pestaña. Las pestañas, con cuántas hay del mismo centro, y su panel son de la pantalla de trabajo.

Abrir una del mismo centro al pulsar su fila lo hace [abrir-la-issue](../abrir-la-issue/), como en las columnas de la mesa (por su `data-id`). La caja de la marca de traspasada la coloca [ver-el-traspaso](../ver-el-traspaso/), que la mesa monta en su raíz y lo hace con todas las de la raíz.

## De qué depende

- El bridge, por la mesa: las del mismo centro vienen al abrir la issue (`GET /api/issues/:id`, [ver-issue](../../../../server/incidencias/ver-issue/)).
- Compartido de incidencias ([compartido](../compartido/)): cuánto hace (`ayudantes-fechas.js`), la criticidad, el origen y la marca de traspasada de una fila (`ayudantes-piezas.js`) y los estilos de la lista y la fila (`fila.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de dos issues tuyas del mismo centro, una con dos enlazadas, en el workspace del bridge.

La fila de una issue del mismo centro, con cuánto hace que entró (`ayudantes-fila.js`), la pinta igual [ver-en-curso](../ver-en-curso/), que lleva su copia.

La lógica pura (`ayudantes-reglas.js`: las enlazadas de Remedy) lleva unitarias y mutantes; la de las fechas, en el compartido; lo demás, unitarias de lo que pinta.

Las pruebas encuentran las enlazadas y las del mismo centro por su marca `data-marca` (`enlazadas`, `del-mismo-centro`), sus filas por su `data-id` y la pestaña por su `data-wtab` y su `data-wpanel`. El e2e no mira textos.

## Estilos

`ver-relacionadas.css`: las enlazadas en sus cajas, la etiqueta de «Por conectar» y el aviso de las parecidas. Ya no están en `web/src/issues/issues.css`. Los subtítulos, la línea de la fila con sus piezas y el vacío son copia de `issues.css`, que los sigue usando con el Backlog; van en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, mandan los suyos y una copia no la pisa.

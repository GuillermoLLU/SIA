# ver-mi-historico (web)

La tarjeta «Histórico semanal» de la mesa, en su columna de la derecha, debajo de la Llamada de un centro: las incidencias que has cogido cada semana, medidas en SIA, una fila por semana con la última arriba.

- **Cada fila:** el día en que empieza la semana, una barra con lo de SGA y, a continuación, lo de SISU, y el total a la derecha (nada si no cogiste ninguna). Al pasar el ratón, la semana con su total y cuántas de cada origen.
- **La escala:** la semana más cargada llena la barra, pero el techo nunca baja de 5, para que una semana floja no la llene.
- **La leyenda** de SGA y SISU, junto al título, y **la nota**: si ya hay algo medido, que lo está con el uso de SIA; si no, que se irá llenando. En las dos, que las resueltas se sumarán cuando se resuelva desde SIA. Sin alto, la nota se esconde para dejar sitio a las semanas.

## Cómo se invoca

`historicoHtml(semanas)` devuelve la tarjeta. La composición (`web/src/main.js`) se la da tal cual a la mesa (`web/src/issues/issues-view.js`, aún sin migrar), porque no usa el bridge ni escucha nada; el panel de la mesa ([ver-la-mesa](../ver-la-mesa/)), al que se la pasa la mesa, la pinta en su columna de la derecha con las semanas que le da el bridge (`history.weeks` de `GET /api/issues`, [ver-mesa](../../../../server/incidencias/ver-mesa/)). Su sitio en la columna, su relleno y su entrada en cascada al llegar a la mesa son de la mesa.

## De qué depende

- El bridge, por la mesa: las semanas vienen con la mesa (`GET /api/issues`).
- Compartido de incidencias ([compartido](../compartido/)): el pie de una tarjeta (`pie-de-tarjeta.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una issue tuya en el workspace del bridge.

Las barras de cada semana (`barrasDe`) ya no están en `web/src/issues/format.js`: solo las usa esta tarjeta.

La lógica pura (`ayudantes-reglas.js`: las barras, si hay algo medido y el día de una semana) y las semanas que pinta (`ayudantes-vista.js`) llevan unitarias y mutantes; la tarjeta, unitarias de lo que pinta.

Las pruebas encuentran la tarjeta y cada semana por su marca `data-marca` (`mi-historico`, `semana`). El e2e no mira textos.

## Estilos

`ver-mi-historico.css`: la tarjeta en el resto del alto de su columna, su título, la leyenda, las semanas en vertical con la última arriba y sus barras, la nota escondida sin alto y, en pantallas estrechas, las semanas con un alto fijo. Ya no están en `web/src/issues/issues.css`. La tarjeta (`.iss-card`) y su cabecera (`.iss-card h3`, `.iss-card-h` y `.iss-card-h > span`) son copia de `issues.css`, que las sigue usando en sus otras tarjetas; van en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, mandan los suyos y una copia no la pisa.

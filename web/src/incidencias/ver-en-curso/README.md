# ver-en-curso (web)

La columna «En curso» de la mesa, la de la izquierda, arriba: cuántas hay y una fila por cada una de las issues tuyas Asignadas o En curso, de la que más tiempo lleva a la que menos, hasta doce. Cada fila lleva su criticidad, su centro, su origen, la marca de traspasada si alguien te la traspasó (con quién, cuándo y por qué en su icono), cuánto hace que entró (en minutos, horas o días) y su texto. Sin ninguna, lo dice: «Nada en curso. Coge la siguiente.». La lista hace scroll dentro de la columna, con una barra fina que solo se ve al pasar por encima.

## Cómo se invoca

`enCursoHtml(issues, ahora)` devuelve la columna. La composición (`web/src/main.js`) la usa tal cual al montar la mesa, porque no usa el bridge ni escucha nada; el panel de la mesa ([ver-la-mesa](../ver-la-mesa/)), al que se la pasa, la pinta con las que reparte en sus listas de lo que le da el bridge (`desk` de `GET /api/issues`, [ver-mesa](../../../../server/incidencias/ver-mesa/)). Abrir una al pulsar su fila (por su `data-id`), su sitio en la mesa (`data-list="doing"`) y su entrada en cascada son de la mesa. La caja de la marca de traspasada la coloca [ver-el-traspaso](../ver-el-traspaso/), que la composición monta en la raíz de la mesa.

## De qué depende

- El bridge, por la mesa: las issues vienen con la mesa (`GET /api/issues`).
- Compartido de incidencias ([compartido](../compartido/)): cuánto hace (`ayudantes-fechas.js`), la criticidad, el origen y la marca de traspasada de una fila (`ayudantes-piezas.js`), y los estilos de la tarjeta (`tarjeta.css`), de la columna (`columna.css`), de la lista y la fila (`fila.css`) y del vacío (`vacio.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una issue tuya en el workspace del bridge.

La fila (`ayudantes-vista.js`, con cuánto hace que entró) es la misma que la de las del mismo centro de [ver-relacionadas](../ver-relacionadas/), que lleva su copia; y la columna, la misma que la de [ver-resueltas](../ver-resueltas/), que lleva la suya.

La fila (`ayudantes-vista.js`) y la columna, con cuántas enseña, cuántas cuenta y el vacío, llevan unitarias y mutantes.

Las pruebas encuentran la columna por su marca `data-marca` (`en-curso`) y sus filas por su `data-id`. El e2e no mira textos.

## Estilos

`ver-en-curso.css`: la línea de la fila con su criticidad, su centro, su origen, su tiempo y su texto es copia de `web/src/issues/issues.css`, que la sigue usando con el Backlog; va en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras se cargue `issues.css`, que importa el Backlog, manda la suya y la copia no la pisa. La tarjeta y su cabecera, la columna, la lista, la fila con la marca de traspasada y su caja, y el vacío vienen del compartido.

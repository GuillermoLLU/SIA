# ver-pendiente-de-cliente (web)

La pestaña «Pendiente de cliente» de Métricas (¿Qué esperamos del cliente?): lo abierto que está ahora en Pendiente del centro o del cliente. Sale en Técnicas; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **Las cifras**, de cada lado: cuántas hay, su MTTR (como siguen abiertas, lo que llevan de media), lo que llevan en pendiente de cliente sumando todas las veces, cuántas llevan más de 24 h sin nota pública nuestra, cuántas han rebotado (dos veces o más en pendiente) y su IDMTTR (lo que mueven el MTTR del periodo).
- **Motivo de pendiente:** por qué esperamos al cliente según nuestra última nota pública, con cuántas y qué parte.
- **Por módulo afectado y por centro:** los 10 con más pendientes de cliente y el resto en una fila, con su parte, lo que llevan en pendiente, sin reclamar, rebotes y antigüedad media, y el total. Clic en una fila para filtrar todo.
- **La sábana**, que ya no se ve y se exporta desde los tres puntos: lo pendiente de cliente del primer lado, de la más antigua a la más reciente, con su título tras el guion, su antigüedad, lo que lleva en pendiente, su última nota pública, su motivo, las veces en pendiente y su IDMTTR.
- **Filtrar la sábana:** un clic en «Sin reclamar más de 24 h», en «Rebotes» o en un motivo deja en la sábana solo esas, y lo dice arriba con cuántas son y «Quitar filtro»; otro clic lo quita. Un doble clic filtra una sola vez.
- **Con unos datos de antes**, sin notas públicas ni rebotes, lo dice («reinicia SIA para que el bridge los calcule»), sin esas cifras ni los filtros.

## Cómo se invoca

`crearPestanaPendienteDeCliente(t)` devuelve la pestaña, que pinta su HTML con `(filas)`, las filas de lo que se mira (la base del IDMTTR), y deja la sábana con su filtro en `t.ui.cliSheet` (`{ list, cols }`), que exporta la vista. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos, la rejilla, la pregunta de la pestaña…), que crea la vista de Métricas, y `t.ui.cliFilter` es el filtro elegido, que pone la vista al pulsar un `data-cli-f`. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.cliente`.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero`, `enPorcentaje`, `duracion` y `duracionConSigno`), el MTTR (`horasDe`, `mttrDe` e `idmttr`) y la sábana (las columnas comunes, `COLUMNAS_DE_LA_SABANA`, y el título tras el guion, `tituloTrasElGuion`).
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

Las horas de una incidencia, el MTTR, el IDMTTR de una incidencia y la duración con signo están en el compartido de métricas, porque también los usan el Resumen, Backlog y `web/src/metrics`. El IDMTTR de un grupo (lo que mueve el MTTR frente al resto, `idmttrDe`, en `ayudantes-resolucion.js`) salió de `web/src/metrics/resolution.js`; [ver-escalados](../ver-escalados/), que también lo usa, lleva su copia (`idmttrDelGrupo`, en `ayudantes-tiempos.js`).

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`pruebas/ayudantes.js` y `pruebas/constantes.js`), que dejan ver con qué se llama a cada cifra y tarjeta, comparan con lo esperado (`pruebas/constantes-salidas.js`) y miran la sábana, columna a columna, con los límites (nota, modificación y resolución en el minuto 0, justo 24 h sin reclamar). Todo lleva mutantes. El e2e abre la pestaña en Técnicas con un CSV inventado de dos incidencias pendientes del cliente, filtra con un doble clic y quita el filtro.

Las pruebas encuentran las tablas por módulo y por centro y el aviso del filtro por su marca `data-marca` (`pendientes-por-mo`, `pendientes-por-ce` y `sabana-filtrada`), los filtros por su `data-cli-f` y las vistas y las pestañas por su `data-face` y `data-tab`.

## Estilos

`ver-pendiente-de-cliente.css`: las tablas por módulo y por centro (`.mt-cli-g`); la lista de los motivos con sus barras (`.mt-blist`), de la que Análisis tiempos lleva su copia de la barra (`.mt-blist-bar`); y «Quitar filtro» (`.mt-jc-clear`), copia del de Escalados. El resto de la pestaña usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores.

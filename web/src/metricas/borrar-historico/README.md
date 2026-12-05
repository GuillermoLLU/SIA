# borrar-historico (web)

La ventana «Eliminar el histórico», que abre «Eliminar histórico…» en el menú de los tres puntos de Métricas cuando hay datos, y el borrado con su avance. Es la mitad web de [borrar-historico](../../../../server/metricas/borrar-historico/).

- **La ventana:** avisa de que no se puede deshacer y de qué se borra (las incidencias guardadas en este ordenador, sus cambios, sus notas y las métricas calculadas; Snowflake no se toca). Eliminar histórico está apagado hasta encender el interruptor «Sí, quiero borrar el histórico», y la pista de debajo dice en cada momento qué falta.
- **Eliminar histórico:** cierra la ventana, sube Métricas arriba del todo y la tapa con la capa de avance: el porcentaje, la barra y lo que queda de borrar lo guardado en este ordenador, preguntado al bridge cada 400 ms y repintado cada 200 ms. El borrado no se cancela, así que la capa no lleva Cancelar. Con dos clics seguidos se borra una sola vez.
- **Al acabar:** Métricas se queda sin datos («Aún no hay datos») y avisa «Histórico eliminado: la próxima carga empieza de cero.».
- **Si falla:** dice el motivo del bridge (por ejemplo, que hay otra carga en marcha), quita la capa y Métricas sigue como estaba.
- **Cerrar sin borrar:** con la ×, Cancelar, Escape o apretando en el fondo; apretar dentro y soltar fuera no la cierra.

## Cómo se invoca

`abrirBorrarHistorico({ raiz, api, avisar, alBorrar })` abre la ventana. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista de Métricas como `abrirBorrarHistorico`, que la llama desde su menú, con:

- `raiz`: la raíz de la vista de Métricas, que tapa la capa.
- `api`: el cliente del bridge de la app (`ui/api.js`), con el que borra y pregunta el avance (`ayudantes-bridge.js`).
- `avisar`: el aviso de la app.
- `alBorrar()`: dejar Métricas sin datos; la composición lo enlaza con `vaciar()` de la vista.

El ritmo del avance lo mide con el reloj del navegador (`Date.now()`); las pruebas lo falsean con los temporizadores de `node:test`.

## De qué depende

- El bridge: borrar (`POST /api/metrics/clear`, [borrar-historico](../../../../server/metricas/borrar-historico/)) y su avance (`GET /api/metrics/progress`, [ver-avance](../../../../server/metricas/ver-avance/)), con su acceso (`ayudantes-bridge.js`: `borrarEnElBridge` y `avanceDelBridge`).
- Del navegador: `inert`.
- Compartido de métricas ([compartido](../compartido/)): el marco de las ventanas (`abrirVentana` y `ventana.css`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (`conDom` y `asentar`) y `ayudantes-marcas.js` (`conMarca`), en las unitarias, con una red falsa propia (`pruebas/ayudantes.js`) y los temporizadores y el reloj falsos de `node:test`; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`), `conMarca` y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado con la cabecera de la consulta (`pruebas/constantes-e2e.js`, copia del de [cargar-csv](../cargar-csv/)) que carga en el bridge desde la página antes de borrar (`cargarEnElBridge`, en `pruebas/ayudantes-e2e.js`), y lo que queda en el bridge, con `pedir`.

La capa de avance (`progress-cover.js` y `progress.js`) con sus estilos la usan también [cargar-csv](../cargar-csv/) y `web/src/metrics` (Actualizar), que aún no está migrada: cada uno lleva su copia. La de aquí solo tiene lo que usa el borrado: su fase única, sin detalle, sin Cancelar y sin la tarjeta del 100 % (al acabar, la vista se repinta sin datos y no se llegaría a ver).

La lógica pura (`ayudantes-estimacion.js`: lo que queda, en segundos y en palabras; `ayudantes-avance.js`: el porcentaje y la tarjeta) lleva unitarias y mutantes; la ventana, el borrado, la capa y la tarjeta, unitarias con el DOM simulado y el e2e, que borra un histórico de verdad desde Métricas con un doble clic.

Las pruebas encuentran la ventana, el interruptor y su casilla, la pista, Eliminar histórico, la ×, Cancelar, la capa, su tarjeta, su porcentaje, su barra, su fase, lo que queda y su detalle por su marca `data-marca` (`ventana-del-borrado`, `interruptor-del-borrado`, `confirmar-el-borrado`, `pista-del-borrado`, `eliminar-el-historico`, `cerrar-la-ventana-del-borrado`, `cancelar-el-borrado`, `capa-del-borrado`, `tarjeta-del-borrado`, `porcentaje-del-borrado`, `barra-del-borrado`, `fase-del-borrado`, `queda-del-borrado` y `detalle-del-borrado`). El e2e no mira textos.

## Estilos

`borrar-historico.css`, después de `compartido/ventana.css`: los colores que usan sus reglas (`--mt-bad` y `--mt-low` en el fondo de la ventana; los de la capa en la capa), la × (copia de la de cargar-csv), el aviso, el interruptor, el botón de borrar en sus dos estados, y la capa encima de Métricas con su tarjeta (el porcentaje, la barra con su brillo, la fase, el detalle, el paso y su nota) y sus animaciones (sin ellas si se piden menos), copia de las de cargar-csv sin Cancelar.

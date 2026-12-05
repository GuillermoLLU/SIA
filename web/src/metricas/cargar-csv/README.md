# cargar-csv (web)

Cargar un CSV de la consulta de Remedy desde el menú de los tres puntos de Métricas («Cargar CSV…»). Es la mitad web de [cargar-csv](../../../../server/metricas/cargar-csv/).

- **Elegir el fichero:** se arrastra a la zona o se elige en el equipo (también con Intro o espacio en la zona). Solo vale un CSV: un nombre de 1 a 200 caracteres, sin barras, que acaba en `.csv`, como pide el bridge; si no, dice «Elige un fichero .csv.» y Cargar CSV se apaga. Con uno bueno, enseña su nombre y Cargar CSV se enciende.
- **Cargar:** cierra la ventana y tapa Métricas con la capa de avance: el porcentaje, la barra, la fase (leer y guardar, recalcular) con lo que queda, su detalle (los MB leídos o las incidencias recalculadas) y Cancelar. Pregunta el avance al bridge cada 400 ms y repinta cada 200 ms; si una pregunta falla, sigue con lo último. La barra nunca retrocede y no llega al 100 % hasta acabar. Métricas no se puede usar mientras tanto.
- **Al acabar:** el 100 % con «Abriendo las métricas con los datos nuevos…» un momento (450 ms), vuelve a leer y abrir los datos de Métricas y avisa de las nuevas y las actualizadas, o de que no hay nada nuevo.
- **Cancelar:** se apaga, dice «Cancelando…» y se lo pide al bridge; se puede mientras lee y guarda, no al recalcular. Solo si el bridge la cancela corta la subida en el navegador y avisa «Cancelado: no ha entrado nada nuevo.». Si el bridge ya no puede (lo leído ya ha entrado) o no se llega a él, Cancelar vuelve a estar a mano y la carga sigue hasta el final, con su aviso de siempre: nunca dice «Cancelado» si algo ha entrado.
- **Si falla** (un CSV vacío o que no es el de la consulta, el bridge, la red, o no se pueden leer los datos nuevos): avisa de por qué, quita la capa y Métricas vuelve a poder usarse.
- **Cerrar la ventana:** con la ×, Cancelar, Escape o apretando en el fondo; apretar dentro y soltar fuera no la cierra.

Un doble clic en Cargar CSV sube una sola vez: el primer clic ya cierra la ventana. Ir a otra vista de SIA no corta la subida; recargar la página sí, y el bridge no guarda nada de una subida a medias.

## Cómo se invoca

`abrirCargarCsv({ raiz, api, avisar, alCargar, ahora })` abre la ventana. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista de Métricas como `abrirCargarCsv`, que la llama desde su menú, con:

- `raiz`: la raíz de la vista de Métricas, que tapa la capa (y a cuyos hijos pone `inert` mientras dura).
- `api`: el cliente del bridge de la app (`ui/api.js`).
- `avisar`: el aviso de la app.
- `alCargar()`: volver a leer y abrir los datos de Métricas; la composición lo enlaza con `recargar()` de la vista.
- `ahora()`: el reloj, en milisegundos, para el ritmo del avance.

## De qué depende

- El bridge: subir el CSV (`POST /api/metrics/csv?name=`, con el fichero tal cual), su avance (`GET /api/metrics/progress`, [ver-avance](../../../../server/metricas/ver-avance/)) y cancelarlo (`POST /api/metrics/cancel`, [cancelar-carga](../../../../server/metricas/cancelar-carga/)), con su acceso (`ayudantes-bridge.js`: `subirAlBridge`, con el nombre escapado y la señal para cortarla; `avanceDelBridge` y `cancelarEnElBridge`).
- Del navegador: `AbortController` (cortar la subida) y `inert`.
- Compartido de métricas ([compartido](../compartido/)): el marco de las ventanas (`abrirVentana` y `ventana.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (`conDom`, `asentar` y `tecla`) y `ayudantes-marcas.js` (`conMarca`), en las unitarias, con una red falsa propia que entiende la señal de cortar (`pruebas/ayudantes.js`, también con una subida que acaba cuando se suelta o se corta si se aborta, `subidaQueSePuedeCortar`) y los temporizadores y el reloj falsos de `node:test`; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`), `conMarca` y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado con la cabecera de la consulta (`pruebas/constantes-e2e.js`) y uno grande de 20.000 incidencias (`csvGrande`, en `pruebas/ayudantes-e2e.js`, con la respuesta del bridge a Cancelar, `respuestaDeCancelar`), y lo que hay en el bridge tras cancelar, con `pedir`.

La capa de avance (`progress-cover.js` y `progress.js`) con sus estilos la usan también [borrar-historico](../borrar-historico/) y `web/src/metrics` (Actualizar), que aún no está migrada: cada uno lleva su copia. La de aquí solo tiene lo que usa el CSV (sus dos fases). La regla del nombre del CSV es copia de la del bridge (`server/shared/csv.js`, `isCsvName`): si cambia una, cambia la otra.

La lógica pura (`ayudantes-estimacion.js`: en qué fase va y lo que queda, en segundos y en palabras; `ayudantes-avance.js`: el porcentaje, el detalle y la tarjeta; `ayudantes-reglas.js`: si es un CSV, el aviso y el fallo; `ayudantes-numeros.js`; y `ayudantes-bridge.js`) lleva unitarias y mutantes; la ventana, la tarjeta, la capa y la subida (`cargar-csv.js`, `ayudantes-fichero.js`, `ayudantes-tarjeta.js`, `ayudantes-capa.js` y `ayudantes-subida.js`), unitarias con el DOM simulado y el e2e. Escape se prueba en sus propios ficheros, porque la escucha de Escape se pone una sola vez por proceso.

Las pruebas encuentran la ventana, la zona, el fichero, su nombre, Cargar CSV, la ×, Cancelar, el error, la capa, su porcentaje, su fase, lo que queda, su detalle y su Cancelar por su marca `data-marca` (`ventana-del-csv`, `elegir-el-csv`, `fichero-del-csv`, `nombre-del-csv`, `cargar-el-csv`, `cerrar-la-ventana-del-csv`, `cancelar-la-ventana-del-csv`, `error-del-csv`, `capa-de-la-carga`, `porcentaje-de-la-carga`, `fase-de-la-carga`, `queda-de-la-carga`, `detalle-de-la-carga` y `cancelar-la-carga`); el e2e la abre desde el menú de Métricas por su `data-more` y su `data-open-csv`, y ve los datos abiertos por las vistas del menú de Métricas (`data-face`). El e2e no mira textos.

## Estilos

`cargar-csv.css`, después de `compartido/ventana.css`, con las reglas de `web/src/metrics/metrics.css` que usa y no da el compartido: los colores que usan sus reglas (`--mt-bad`, `--mt-low` y `--mt-sel` en el fondo de la ventana; los de la capa en la capa), la × (copia de la de borrar-historico), el botón principal, la pista y el error (copia de los de construir-sql), la zona de soltar (marcada al arrastrar encima), la capa encima de Métricas con su tarjeta (el porcentaje, la barra con su brillo, la fase, el detalle, los pasos y su nota), sus animaciones (sin ellas si se piden menos) y Cancelar.

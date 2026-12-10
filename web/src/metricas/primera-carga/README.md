# primera-carga (web)

La ventana «Primera carga», que abre «Cargar datos» cuando Métricas aún no tiene datos: el periodo que se trae de Snowflake la primera vez. La carga la hace [actualizar-metricas](../actualizar-metricas/), mitad web de [actualizar-metricas](../../../../server/metricas/actualizar-metricas/) del bridge.

- **El periodo:** el panel de Métricas, del 1 de enero de 2025 a hoy al abrir (el año anterior al servicio, para comparar), entre el 1 de enero de 2020 y hoy. Un mes en «Desde» empieza el día 1 y en «Hasta» acaba su último día; con doble clic, ese mes entero; un día fija ese extremo; ‹ › cambian el año que se enseña sin cambiar el periodo. Arriba, el periodo con sus días.
- **Cargar datos:** cierra la ventana y pide la carga de ese periodo, del primer día al último incluido (`{ from, to }`, AAAA-MM-DD). Con dos clics seguidos se pide una sola vez.
- **Cerrar sin cargar:** con la ×, Cancelar, Escape o apretando en el fondo; apretar dentro y soltar fuera no la cierra.

## Cómo se invoca

`abrirPrimeraCarga({ alElegir })` abre la ventana encima de la app. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista de Métricas como `abrirPrimeraCarga`, que la llama desde su botón cuando no hay datos, con:

- `alElegir(rango)`: cargar ese periodo; la composición lo enlaza con la actualización de [actualizar-metricas](../actualizar-metricas/).

Qué día es hoy lo lee del reloj del navegador (`new Date()`); las pruebas lo fijan con los temporizadores de `node:test`: las de la ventana, con los de su prueba, y las del calendario, el periodo y el panel, con `mock.timers` (`modeloEn`, en `pruebas/ayudantes-calendario.js`), para que la mutación también pueda ejecutarlas.

## De qué depende

- No habla con el bridge: el periodo elegido se lo da a quien carga.
- Compartido de métricas ([compartido](../compartido/)): el marco de las ventanas (`abrirVentana` y `ventana.css`, con la ×, el botón principal y la pista), la fecha corta y los meses de los formatos (`fechaCorta` y `MESES`), los minutos de un día y los milisegundos de un minuto (`DIA` y `MS_POR_MINUTO`) y el periodo en palabras (`periodoEnPalabras`), en el resumen del periodo.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (`conDom` y `tecla`) y `ayudantes-marcas.js` (`conMarca`), en las unitarias, con el reloj falso de `node:test`; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`), `conMarca` y `E2E` (`ui/pruebas/constantes.js`), con lo que la página pide al bridge (`pruebas/ayudantes-e2e.js`).

El modelo del calendario, el panel del periodo y sus estilos los usa también [construir-sql](../construir-sql/), que abre en el año de hoy: cada una lleva su copia, y si cambia el panel de una, cambia el de la otra. `web/src/metrics`, que aún no está migrada, lleva el suyo para la barra de Métricas y Equipo soporte. La copia de aquí solo tiene lo que usa esta ventana: abre en 2025, no avisa de los cambios y da el periodo como `{ from, to }`.

La lógica pura (`ayudantes-calendario.js`: el calendario de 2020 a hoy, que abre en 2025; `ayudantes-periodo.js`: el resumen del periodo y qué periodo sale de cada elección; `ayudantes-panel.js`: el panel; y `ayudantes-fechas.js`: el día de un minuto) lleva unitarias y mutantes; la ventana y los eventos del panel (`primera-carga.js`, `ayudantes-ventana.js` y `ayudantes-eventos.js`), unitarias con el DOM simulado y el e2e, que elige un mes y pide la carga de ese periodo con un doble clic una sola vez, y cierra con Escape sin pedir nada. Escape se prueba en sus propios ficheros, porque la escucha de Escape se pone una sola vez por proceso.

Las pruebas encuentran la ventana, el periodo, la ×, Cancelar y Cargar datos por su marca `data-marca` (`ventana-de-la-primera-carga`, `periodo-de-la-primera-carga`, `cerrar-la-primera-carga`, `cancelar-la-primera-carga` y `cargar-la-primera-carga`), y los botones del panel por su `data-pick-month`, `data-pick-day` y `data-year`; el e2e abre la ventana con el `data-update` de Métricas. El e2e no mira textos.

## Estilos

`primera-carga.css`, después de `compartido/ventana.css`: el panel del periodo (la cabecera, los dos lados con su fecha, el año, los meses y los días, en una columna en pantallas estrechas), la ventana ancha y el sitio del calendario, copia de los de construir-sql.

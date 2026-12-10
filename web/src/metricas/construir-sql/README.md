# construir-sql (web)

La ventana «Construir la consulta de un periodo», que abre «Construir SQL…» en el menú de los tres puntos de Métricas. Es la mitad web de [construir-sql](../../../../server/metricas/construir-sql/).

- **El periodo:** el panel de Métricas, del 1 de enero del año de hoy a hoy al abrir, entre el 1 de enero de 2020 y hoy. Un mes en «Desde» empieza el día 1 y en «Hasta» acaba su último día; con doble clic, ese mes entero; un día fija ese extremo; ‹ › cambian el año que se enseña sin tocar el periodo. Lo que no ha llegado no se puede elegir, así que no hay fechas imposibles ni vacías.
- **Construir:** pide la consulta de ese periodo y la enseña debajo, con Copiar. Mientras la pide se apaga, y el segundo clic de un doble clic no la pide otra vez. Si el bridge no la construye, dice por qué. Cambiar el periodo esconde la consulta, Copiar y el error.
- **Copiar:** la copia y avisa «Consulta copiada.»; si el portapapeles no deja, avisa de que se copie a mano. El segundo clic de un doble clic no copia otra vez.
- **Cerrar:** con Escape o apretando en el fondo; apretar dentro y soltar fuera no la cierra. No lleva ×.

Solo es texto: SIA no ejecuta la consulta.

## Cómo se invoca

`abrirConstruirSql({ api, avisar, ahora })` abre la ventana encima de la app. La composición (`web/src/main.js`) se la pasa a la vista de Métricas como `abrirConstruirSql`, que la llama desde su menú, con:

- `api`: el cliente del bridge de la app (`ui/api.js`), con el que pide la consulta (`ayudantes-bridge.js`).
- `avisar`: el aviso de la app.
- `ahora()`: el reloj, para saber qué día es hoy.

## De qué depende

- El bridge: la consulta de un periodo (`GET /api/metrics/sql?from=&to=`, [construir-sql](../../../../server/metricas/construir-sql/)), con su acceso (`ayudantes-bridge.js`: `consultaDelBridge`, con las fechas escapadas).
- Del navegador: el portapapeles (`navigator.clipboard`).
- Compartido de métricas ([compartido](../compartido/)): el marco de las ventanas (`abrirVentana` y `ventana.css`), la fecha corta y los meses de los formatos (`fechaCorta` y `MESES`), los minutos de un día y los milisegundos de un minuto (`DIA` y `MS_POR_MINUTO`) y el periodo en palabras (`periodoEnPalabras`), en el resumen del periodo.
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (`conDom`, `asentar` y `tecla`) y `ayudantes-marcas.js` (`conMarca`), en las unitarias, con una red falsa propia que apunta lo que se pide, con la que abre la ventana `abrirLaConsulta` (`pruebas/ayudantes.js`) y un portapapeles falso (`conPortapapeles`); y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`), `conMarca` y `E2E` (`ui/pruebas/constantes.js`).

El modelo del calendario, el panel del periodo y sus estilos los usa también [primera-carga](../primera-carga/), que abre en 2025: cada una lleva su copia, y si cambia el panel de una, cambia el de la otra. `web/src/metrics`, que aún no está migrada, lleva el suyo para la barra de Métricas y Equipo soporte. La copia de aquí solo tiene lo que usa esta ventana.

La lógica pura (`ayudantes-calendario.js`: el calendario de 2020 a hoy; `ayudantes-periodo.js`: el resumen del periodo y qué periodo sale de cada elección; `ayudantes-panel.js`: el panel; `ayudantes-fechas.js`: el día de un minuto; y `ayudantes-bridge.js`) lleva unitarias y mutantes; la ventana, sus eventos y el panel en marcha (`construir-sql.js`, `ayudantes-pantalla.js` y `ayudantes-eventos.js`), unitarias con el DOM simulado y el e2e. Escape se prueba en sus propios ficheros, porque la escucha de Escape se pone una sola vez por proceso.

Las pruebas encuentran la ventana, el periodo, Construir, Copiar, la consulta y el error por su marca `data-marca` (`ventana-de-la-consulta`, `periodo-de-la-consulta`, `construir-la-consulta`, `copiar-la-consulta`, `la-consulta` y `error-de-la-consulta`), y los botones del panel por su `data-pick-month`, `data-pick-day` y `data-year`; el e2e la abre desde el menú de Métricas por su `data-more` y su `data-open-sql`. El texto del panel solo lo comprueba su unitaria, y el e2e no mira textos.

## Estilos

`construir-sql.css`, después de `compartido/ventana.css`, con lo que usa esta ventana y no da el compartido: el error (copia del de cargar-csv), la ventana ancha, el sitio del calendario y el panel del periodo (su cabecera, los dos lados, los años, los meses y los días, en una columna en pantallas estrechas), copia de los de primera-carga, y la caja de la consulta, con su desplazamiento propio.

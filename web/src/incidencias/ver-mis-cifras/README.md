# ver-mis-cifras (web)

Las cinco cifras de arriba de la mesa, una caja cada una, con su explicación debajo y al pasar el ratón:

- **Cogidas por semana:** la media de las últimas semanas medidas en SIA.
- **Cogidas a tiempo:** el porcentaje de críticas cogidas en 15 min y altas en 2 h; sin medir, una raya.
- **Tiempo medio en coger:** desde que entra la issue, en minutos, horas o días, redondeado; sin medir, una raya.
- **Tiempo típico de resolución:** una raya, hasta que se resuelva desde SIA.
- **Cola:** las que puedes coger, de tus orígenes, sin coger.

Sin sitio, las cajas se estrechan y dejan la explicación solo al pasar el ratón.

## Cómo se invoca

`cifrasHtml(historico, libres)` devuelve la fila de las cinco. La composición (`web/src/main.js`) se la da tal cual a la mesa (`web/src/issues/issues-view.js`, aún sin migrar), porque no usa el bridge ni escucha nada; el panel de la mesa ([ver-la-mesa](../ver-la-mesa/)), al que se la pasa la mesa, la pinta arriba con lo que le da el bridge (`history` y `free` de `GET /api/issues`, [ver-mesa](../../../../server/incidencias/ver-mesa/)), y su entrada en cascada al llegar a la mesa es de la mesa.

## De qué depende

- El bridge, por la mesa: lo medido y la cola vienen con la mesa (`GET /api/issues`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una issue tuya en el workspace del bridge.

Cómo se escribe una duración (`duracion`) es copia de `duration` de `web/src/issues/format.js`, aún sin migrar, que la sigue usando para cuánto hace en el Backlog.

La lógica pura (`ayudantes-reglas.js`: la duración, a tiempo y en coger) y la caja de una cifra (`ayudantes-vista.js`) llevan unitarias y mutantes; la fila, unitarias de lo que pinta.

Las pruebas encuentran la fila y cada cifra por su marca `data-marca` (`mis-cifras`; `cogidas-por-semana`, `cogidas-a-tiempo`, `tiempo-en-coger`, `tiempo-de-resolucion` y `cola`). El e2e no mira textos.

## Estilos

`ver-mis-cifras.css`: la fila de cinco cajas y cada caja con su nombre, su valor y su explicación, y más apretadas, sin la explicación, cuando la mesa no tiene ancho. Ya no están en `web/src/issues/issues.css`.

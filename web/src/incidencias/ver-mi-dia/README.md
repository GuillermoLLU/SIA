# ver-mi-dia (web)

La tarjeta «Hoy» de la mesa, arriba en su columna de la derecha:

- **El título** con la fecha de los datos que le dan (la de cargar la foto).
- **Las resueltas de hoy**, en grande, frente al objetivo del equipo de 15 a 20 por turno, y cuántas de SGA y de SISU.
- **La barra:** se llena con las resueltas sobre 20, hasta llenarse del todo, con una marca donde empieza el objetivo (15).
- **Las cuentas:** las cogidas hoy en SIA, las en curso con su tope (N de 5) y las pendientes de terceros.
- **Los botones** que le dan: el de coger la siguiente y, debajo, el de traspasar varias.

Sin alto, el número grande y las cuentas se aprietan.

## Cómo se invoca

`diaHtml({ hoy, cogidasEnSia, enCurso, maximo, pendientes, fecha, boton })` devuelve la tarjeta. La composición (`web/src/main.js`) la usa tal cual al montar la mesa, porque no usa el bridge ni escucha nada. El panel de la mesa ([ver-la-mesa](../ver-la-mesa/)), al que se la pasa, la pinta con lo que le da el bridge (`today`, `history.claimedToday` y `maxDoing` de `GET /api/issues`, [ver-mesa](../../../../server/incidencias/ver-mesa/)), las en curso y las pendientes que cuenta en sus listas, la fecha de los datos que le da [cargar-foto](../cargar-foto/) y el botón que le da [coger-siguiente](../coger-siguiente/). Su sitio y su hueco en la columna, y su entrada en cascada con la barra creciendo al llegar a la mesa, son de la mesa.

## De qué depende

- El bridge, por la mesa: lo de hoy viene con la mesa (`GET /api/issues`).
- Compartido de incidencias ([compartido](../compartido/)): los estilos de la tarjeta (`tarjeta.css`); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Compartido global, solo en las pruebas: en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una issue tuya en el workspace del bridge; encuentra la fecha por la marca de cargar-foto (`fecha-de-la-foto`) y el botón por el `data-take` de coger-siguiente.

La lógica pura (`ayudantes-reglas.js`: cuánto se llena la barra) y dónde empieza el objetivo (`constantes.js`) llevan unitarias y mutantes; la tarjeta, unitarias de lo que pinta.

Las pruebas encuentran la tarjeta por su marca `data-marca` (`mi-dia`). El e2e no mira textos.

## Estilos

`ver-mi-dia.css`: las resueltas en grande con su explicación, la barra con la marca del objetivo y las cuentas, y más apretadas sin alto. La tarjeta (`.iss-card`) y su cabecera (`.iss-card h3` y `.iss-card-h`) vienen del compartido de incidencias (`compartido/tarjeta.css`).

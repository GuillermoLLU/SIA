# dock

El dock, flotando abajo en el centro: los iconos de la mesa, el Backlog y Métricas que tiene la persona, en ese orden, cada uno a su vista. Solo con más de un destino; con uno o ninguno, no se ve (`body.no-dock`). Mientras se hace scroll fuera de él se atenúa para leer lo que tapa (`.dim`) y se recupera a los 900 ms o al pasar el ratón; en el Chat se esconde hacia abajo.

## Cómo se invoca

`montarElDock({ dock, botones, persona, irA })`, desde `web/src/main.js`: `dock` es la `.sidebar`; `botones`, los de la mesa, el Backlog y Métricas; `irA(vista)`, lo que hace cada uno, que la composición enlaza con [cambiar-de-vista](../cambiar-de-vista/).

## De qué depende

- Compartido de navegacion: `destinos` (qué iconos lleva).
- Compartido global: `ui/html.js` (`svg`, los iconos de `constantes.js`, que [cambiar-de-vista](../cambiar-de-vista/) lleva también, con su copia, para el botón de volver).
- De [acceso](../../acceso/): las vistas de la persona, por la composición.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js`, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: cuándo hay dock), con mutantes (`mutantes.js`), y el dock con el DOM simulado y el reloj de `node:test` (`dock.test.js`: los iconos, a dónde lleva cada uno, sin dock con un solo destino y cómo se atenúa y se recupera). Los e2e van al Backlog y a Métricas desde el dock y abren SIA con una sola vista, sin dock. Las pruebas encuentran sus botones y las vistas por su marca `data-marca` (`ir-a-la-mesa`, `ir-al-backlog`, `ir-a-metricas`, `vista-del-backlog` y `vista-de-metricas`).

## Estilos

`dock.css`: el dock de cristal (`.sidebar`), sin dock (`body.no-dock`), escondido en el Chat (`body.in-chat`), atenuado (`.dim`), los botones de la barra de arriba que se quedan en él ocultos, sus botones (`.nav-btn`, el activo y su icono) y cómo sube al arrancar (`body.booting` y `body.ready`).

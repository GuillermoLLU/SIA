# encontrar-el-bridge

Dónde está el bridge. La app de escritorio pasa sus puertos en la dirección (`?ws=&api=`); en el navegador (desarrollo) se pregunta a los tres pares de puertos candidatos y se prefiere el bridge de desarrollo (`node dev.mjs`), porque con una app SIA instalada y abierta el primer par es el suyo. Sin ninguno que responda, el primer par.

## Cómo se invoca

`encontrarElBridge(q)`, desde `web/src/main.js`, con los parámetros de la dirección. Devuelve `{ wsUrl, apiBase }`.

## De qué depende

- Bridge: `GET /api/ping` de cada par candidato, con una espera de 900 ms (`ayudantes-sondeo.js`).
- Nada de otros dominios ni del compartido.

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: las direcciones, los puertos de la dirección y cuál elegir), con mutantes (`mutantes.js`), y la búsqueda con una red falsa (`encontrar.test.js`: con los puertos en la dirección no pregunta a nadie; sin ellos, a todos, y se queda con el de desarrollo, el instalado o el primer par). No lleva e2e propio: nadie la usa, sale sola, y la recorren todos los e2e de la web, que abren SIA con los puertos del bridge de prueba en la dirección.

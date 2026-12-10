# pintar-el-tema-guardado

Las pantallas que salen al arrancar (el candado echado y el inicio de sesión) lo hacen antes de que exista la app y de que se aplique el tema. Para que no aparezcan con los colores de primer pintado, se adelantan con la copia de los colores del último tema que dejó [cambiar-de-tema](../cambiar-de-tema/). Sin copia, no pinta nada; con una copia estropeada o que no trae los doce colores de un tema como texto, no pinta nada y la borra.

## Cómo se invoca

`pintarElTemaGuardado()`. La composición (`web/src/main.js`) la llama si al abrir SIA el candado está echado y se la da al inicio de sesión ([acceso](../../acceso/), `pintarTema`).

## De qué depende

- Compartido de apariencia: `variablesDe`; y, solo en las pruebas, `conAlmacen`.
- Del navegador: `localStorage`.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (`conDom`), `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

Pinta las variables con su copia de `pintarLasVariables` (`ayudantes-pintar.js`), que lleva también [cambiar-de-tema](../cambiar-de-tema/), y dónde se guarda la copia de los colores (`CLAVE_DE_LOS_COLORES`, en `constantes.js`), también copia de la suya.

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: leer la copia, también vacía o estropeada, y si trae todos los colores), con mutantes (`mutantes.js`), y el pintado con el DOM simulado (`tema-guardado.test.js`: con copia, sin ella, estropeada y sin los colores de un tema). El e2e elige el oscuro, echa el candado, vuelve a abrir SIA y comprueba que la puerta sale ya con los colores del oscuro.

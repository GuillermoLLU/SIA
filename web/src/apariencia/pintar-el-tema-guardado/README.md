# pintar-el-tema-guardado

Las pantallas que salen al arrancar (el candado echado y el inicio de sesión) lo hacen antes de que exista la app y de que se aplique el tema. Para que no aparezcan con los colores de primer pintado, se adelantan con la copia de los colores del último tema que dejó [cambiar-de-tema](../cambiar-de-tema/). Sin copia, no pinta nada; con una copia estropeada, no pinta nada y la borra.

## Cómo se invoca

`pintarElTemaGuardado()`. La composición (`web/src/main.js`) la llama si al abrir SIA el candado está echado y se la da al inicio de sesión ([acceso](../../acceso/), `pintarTema`).

## De qué depende

- Compartido de apariencia: `variablesDe` y `CLAVE_DE_LOS_COLORES`.
- Del navegador: `localStorage`.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (`conDom` y `conAlmacen`), `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

Pinta las variables con su copia de `pintarLasVariables` (`ayudantes-pintar.js`), que lleva también [cambiar-de-tema](../cambiar-de-tema/).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: leer la copia, también vacía o estropeada), con mutantes (`mutantes.js`), y el pintado con el DOM simulado (`tema-guardado.test.js`). El e2e elige el oscuro, echa el candado, vuelve a abrir SIA y comprueba que la puerta sale ya con los colores del oscuro.

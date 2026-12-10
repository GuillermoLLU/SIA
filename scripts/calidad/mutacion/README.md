# mutacion

Prueba que las unitarias de una feature detectan los cambios en su lógica pura (módulos sin interfaz, red, ficheros ni temporizadores). Busca en las carpetas indicadas los ficheros de mutantes (`pruebas/mutantes.js`) y, por cada mutante, vuelve a cargar el módulo con su cambio y ejecuta las unitarias a las que apunta: si alguna falla o no termina en 2 segundos, está cazado; si pasan todas, sobrevive. Los e2e no se ejecutan.

Va en un solo proceso, sin arrancar el producto ni otros procesos, y no escribe nada en el repositorio: el cambio se hace al cargar el módulo. Las hojas `.css` que importa el código se cargan vacías, como en las unitarias y la cobertura, para poder mutar también el módulo que pinta una vista con su hoja.

## Cómo se invoca

```bash
npm run test:mutation -- web/src/acceso/bloquear server/conocimiento/publicar-skill
```

Sin carpetas no muta nada: la mutación se lanza por feature. Dice de cada fichero de mutantes cuántos se cazan y cuáles siguen vivos. Sale con 0 si se cazan todos o si no hay mutantes y con 1 si alguno sobrevive. Si falta la carpeta, no vale, las unitarias fallan sin mutar nada o un mutante busca algo que no sale una sola vez en su fichero, lo dice y sale con 2.

## El fichero de mutantes

`pruebas/mutantes.js` de cada feature exporta `MUTANTES`, una lista de `{ fichero, busca, cambia, pruebas }`: el módulo que se cambia, el texto que se busca, por qué se cambia y las unitarias que lo tienen que cazar, con las rutas relativas al propio fichero.

Las unitarias a las que apuntan los mutantes usan `test` con un nombre y una función sin parámetros: se ejecutan sin el contexto de `node:test`. Para fijar el reloj usan `mock.timers` de `node:test`, que el registro da tal cual, y lo dejan como estaba al acabar.

## De qué depende

- Del compartido de `calidad`: `validarCarpetas`.
- De `node:module` (`registerHooks`), con el que se marca lo que importa cada unitaria (`ganchos.js`), se recogen sus casos (`registro.js`), se carga el módulo cambiado y se cargan vacías las hojas de estilos.

Si el fichero usa saltos de línea de Windows (CRLF, como los deja git en Windows), los del mutante se toman igual: un mutante escrito con `\n` vale en los dos.

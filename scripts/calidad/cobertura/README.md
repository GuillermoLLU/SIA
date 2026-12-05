# cobertura

Mide la cobertura de las carpetas indicadas con la de `node --test`, ejecutando solo sus unitarias. Solo cuenta el código: deja fuera `pruebas/`, `*.test.js` y `*.e2e.js`. Falla si las líneas, las ramas o las funciones no llegan al 100 %.

## Cómo se invoca

```bash
npm run test:coverage -- web/src/lock server/lock
```

Sin carpetas no mide nada: la cobertura se mide por feature. Sale con 0 si llega al 100 % y con 1 si no, con la tabla por fichero y las líneas sin cubrir. Si falta la carpeta o no vale, lo dice y sale con 2.

## De qué depende

Del compartido de `calidad`: `validarCarpetas`, `globs` y `ejecutarOrden`. Su gancho (`sin-estilos.js`) carga vacías las hojas `.css` que importa el código; unitarias lleva uno igual.

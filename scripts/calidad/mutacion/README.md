# mutacion

Lanza la mutación de las carpetas indicadas con Stryker y su runner TAP sobre `node --test`. Muta el código de esas carpetas (sin `pruebas/`, `*.test.js` ni `*.e2e.js`) y, por cada mutante, ejecuta solo las unitarias que pasan por él. Los e2e no se ejecutan.

Es incremental: guarda lo hecho en `reports/mutacion/<huella>.json`, una huella por conjunto de carpetas, y la próxima vez solo vuelve a probar lo que ha cambiado.

## Cómo se invoca

```bash
npm run test:mutation -- web/src/lock server/lock
```

Sin carpetas no muta nada: la mutación se lanza por feature. Sale con 0 si las unitarias detectan todos los mutantes y con 1 si alguno sobrevive o no lo cubre ninguna; Stryker enseña cuáles y deja el informe en `reports/mutation/`. Si falta la carpeta, no vale o Stryker no puede empezar, lo dice y sale con 2.

Solo se muta lo que las unitarias ejecutan en su propio proceso: la entrada de cada orden se queda en una línea sin nada que mutar.

## De qué depende

- Del compartido de `calidad`: `validarCarpetas`, `globs`, `PATRON_UNITARIAS` y `SIN_ESTILOS` (cada unitaria corre con las hojas `.css` vacías).
- De `@stryker-mutator/core` y `@stryker-mutator/tap-runner`, con la versión fijada. En `overrides` de `package.json`, Stryker usa minimatch, glob y qs en versiones sin avisos de seguridad.

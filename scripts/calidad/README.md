# calidad

Las órdenes con las que se prueba y se revisa SIA. Cada feature prueba solo lo suyo y todo se puede lanzar por carpetas, para que ninguna ejecución crezca con el tamaño del proyecto.

| Feature | Orden | Qué ejecuta |
|---|---|---|
| [unitarias](unitarias/) | `npm test [-- carpeta…]` | Las unitarias (`*.test.js`), todas o las de esas carpetas |
| [e2e](e2e/) | `npm run test:e2e [-- carpeta…]` | Las de extremo a extremo (`*.e2e.js`), todas o las de esas carpetas |
| [cobertura](cobertura/) | `npm run test:coverage -- carpeta…` | La cobertura de esas carpetas, con el 100 % como mínimo |
| [mutacion](mutacion/) | `npm run test:mutation -- carpeta…` | La mutación de esas carpetas, sin que sobreviva ningún mutante |
| [afectadas](afectadas/) | `node scripts/calidad/afectadas/afectadas.js <base>` | Lista las carpetas de feature que toca un cambio respecto a la base |
| [revision](revision/) | `npm run revision -- <puerto>` | Arranca SIA con el código del árbol por un solo puerto, con una base falsa y dos cuentas, para revisarlo en vivo |

La cobertura y la mutación se lanzan siempre por feature: sin carpetas no hacen nada. La mutación solo ejecuta unitarias; los e2e quedan fuera porque cada mutante los repetiría.

El CI (`.github/workflows/test.yml`) ejecuta siempre `npm test` y la compilación de la web, y la cobertura, la mutación y los e2e solo de las carpetas que lista `afectadas`.

Las pruebas de cada feature viven en su carpeta `pruebas/`: unitarias en `*.test.js` y de extremo a extremo en `*.e2e.js`. Las carpetas del producto que aún no se han migrado llevan su `*.test.js` al lado del código, salvo las que ya tienen su `pruebas/` (`server/config` y `server/skills`), y las órdenes las recogen igual.

Cada e2e prueba solo lo suyo: lo que ya prueba otro (entrar, crear lo que necesita) lo da por bueno. Las carreras, los límites y los errores poco comunes van en las unitarias. Se lanzan solo las carpetas que se tocan y, si lo tocado es compartido, las de quien lo usa.

## Compartido

`compartido/` lo usan las cuatro órdenes de prueba y `afectadas`: valida las carpetas que llegan por la línea de órdenes (`validarCarpetas`), arma un patrón por carpeta (`globs`), lanza `node --test` en la carpeta de trabajo y devuelve su código de salida (`ejecutarOrden`), fija el patrón de las unitarias (`PATRON_UNITARIAS`) y los caracteres que admite una carpeta (`CARACTERES`), con los que `afectadas` deja fuera las que las órdenes no admitirían.

También trae el gancho de estilos (`sin-estilos.js`, que registra `gancho-estilos.js`; su dirección es `SIN_ESTILOS`): en las unitarias, la cobertura y la mutación, importar una hoja `.css` da un módulo vacío, para que las vistas que importan sus estilos se puedan probar en Node. En el navegador los estilos los pone Vite.

Una carpeta vale si es relativa, está dentro del proyecto, existe y solo lleva letras, números, `_`, `-`, `.` y `/` (o `\` en Windows), con 200 caracteres como mucho. Se admiten 200 carpetas por orden.

## Datos

No es dueño de datos del producto. La mutación deja en `reports/` lo que guarda entre ejecuciones y en `.stryker-tmp/` su copia temporal; las dos carpetas están fuera de git.

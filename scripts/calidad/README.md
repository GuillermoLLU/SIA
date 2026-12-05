# calidad

Las órdenes con las que se prueba y se revisa SIA. Cada feature prueba solo lo suyo y todo se puede lanzar por carpetas, para que ninguna ejecución crezca con el tamaño del proyecto.

| Feature | Orden | Qué ejecuta |
|---|---|---|
| [unitarias](unitarias/) | `npm test [-- carpeta…]` | Las unitarias (`*.test.js`), todas o las de esas carpetas |
| [e2e](e2e/) | `npm run test:e2e [-- carpeta…]` | Las de extremo a extremo (`*.e2e.js`), todas o las de esas carpetas |
| [cobertura](cobertura/) | `npm run test:coverage -- carpeta…` | La cobertura de esas carpetas, con el 100 % como mínimo |
| [mutacion](mutacion/) | `npm run test:mutation -- carpeta…` | Los mutantes de esas carpetas, sin que sobreviva ninguno |
| [afectadas](afectadas/) | `node scripts/calidad/afectadas/afectadas.js <base>` | Lista las carpetas de feature que toca un cambio respecto a la base |
| [revision](revision/) | `npm run revision -- <puerto>` | Arranca SIA con el código del árbol por un solo puerto, con una base falsa y dos cuentas, para revisarlo en vivo |

La cobertura y la mutación se lanzan siempre por feature: sin carpetas no hacen nada. Las dos ejecutan solo unitarias. La cobertura mide todo el código de la carpeta que esas unitarias cargan, rutas e interfaz incluidas; la mutación, solo la lógica pura (los módulos sin interfaz, red, ficheros ni temporizadores) que digan sus mutantes. Las rutas llevan unitarias y e2e. La interfaz lleva e2e y las unitarias de su lógica pura; alguna, además, unitarias con el DOM simulado.

Una prueba localiza los elementos de la pantalla por su marca `data-*`, nombrada por lo que hace. El texto de un elemento solo lo comprueba la prueba de la pieza que lo pinta. Lo cumplen las pruebas de laboratorio, gestionar-enlaces, paleta-de-skills, cuenta-de-copilot, las demás features de asistente, bloquear, cambiar-pin, construir-sql, cargar-csv, borrar-historico, actualizar-metricas, primera-carga y exportar-pdf de métricas, la ventana, la tarjeta y la capa del compartido de métricas y los diálogos; las demás de pantalla aún buscan también por clase, id o texto y se pasan al tocar su feature.

El CI (`.github/workflows/test.yml`) ejecuta siempre `npm test` y la compilación de la web, y la cobertura, la mutación y los e2e solo de las carpetas que lista `afectadas`.

Las pruebas de cada feature viven en su carpeta `pruebas/`: unitarias en `*.test.js`, mutantes en `mutantes.js` y de extremo a extremo en `*.e2e.js`. Las carpetas del producto que aún no se han migrado y el compartido global llevan su `*.test.js` al lado del código. Además tienen una `pruebas/` `server/config` (las del almacén), `server/updates` (las de su ruta y su e2e), `server/shared` (los ayudantes de prueba del bridge y las pruebas y los mutantes de la ficha de una skill), `web/src/ui` (las de los diálogos y los ayudantes de la web, y los mutantes de no repetir una acción en curso, que cazan las unitarias de al lado del código), `web/src/metrics` (la mesa de Métricas con sus datos de prueba y su e2e, las unitarias de los clics y de las fases, y los mutantes de los clics, las fases, las fechas rápidas y las marcas de Equipo soporte, que cazan las unitarias de al lado del código) y `web/src/theme` (las unitarias y los mutantes de las variables del tema claro de las vistas previas). Las órdenes las recogen todas igual.

Cada e2e prueba solo lo suyo: lo que ya prueba otro (entrar, crear lo que necesita) lo da por bueno. Las carreras, los límites y los errores poco comunes van en las unitarias. Se lanzan solo las carpetas que se tocan y, si lo tocado es compartido, las de quien lo usa.

## Compartido

`compartido/` valida las carpetas que llegan por la línea de órdenes (`validarCarpetas`, que usan las cuatro órdenes de prueba), arma un patrón por carpeta (`globs`) y lanza `node --test` en la carpeta de trabajo y devuelve su código de salida (`ejecutarOrden`, con sus ayudantes y `corte.js`; los dos los usan unitarias, e2e y cobertura). También fija los caracteres que admite una carpeta (`CARACTERES`), con los que `afectadas` deja fuera las que las órdenes no admitirían.

Unitarias y cobertura llevan cada una su gancho de estilos (`sin-estilos.js`), y la mutación lo hace en sus propios ganchos (`ganchos.js`): importar una hoja `.css` da un módulo vacío, para que las vistas que importan sus estilos se puedan probar y mutar en Node. En el navegador los estilos los pone Vite.

Una carpeta vale si es relativa, está dentro del proyecto, existe y solo lleva letras, números, `_`, `-`, `.` y `/` (o `\` en Windows), con 200 caracteres como mucho. Se admiten 200 carpetas por orden.

## Datos

No es dueño de datos del producto ni deja nada al terminar. `ejecutarOrden` da a las pruebas una carpeta temporal propia y la borra al acabar; si se corta la orden, cierra antes todo lo que ha lanzado.

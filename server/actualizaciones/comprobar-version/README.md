# comprobar-version (bridge)

`GET /api/version` → `{ current, latest, url, notes, updateAvailable }`: la versión instalada, la última publicada (con su enlace y sus notas) y si es posterior. Las versiones se comparan número a número (major.minor.patch); lo que no es un número cuenta como 0. Sin base en uso, sin fila o si la base no responde, sin aviso: `latest` vacío y `updateAvailable` a `false`.

## Cómo se invoca

`rutaComprobarVersion(version)`, desde `server/index.js`, que le pasa además la base en uso.

## De qué depende

- La base de conocimiento: la tabla `app_version`, opcional (`ayudantes-base.js`).
- Compartido global: `shared/http.js` (`json`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`servir` y `pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`, `abrirBridge`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: qué versión es posterior, también con una parte que no es un número en cualquiera de las dos, y lo que se responde), con mutantes (`mutantes.js`), salvo tres equivalentes: las partes de una versión y la primera diferencia son números o nada, y con ellos cambiar `?? 0` por `|| 0` da lo mismo. La ruta con una base falsa (`rutas.test.js`: con fila, sin base, sin fila y sin red) y el e2e, que la pide a un bridge sin base y comprueba que otro método da 404.

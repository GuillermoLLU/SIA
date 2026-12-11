# ver-configuracion (bridge)

`GET /api/config`: lo que la web enseña de la configuración personal, `{ jira, remedy, sandbox, github, snowflake, version }`. De Remedy, la URL, el usuario y la contraseña saneados; del sandbox (`ayudantes.js`, `vistaDelSandbox`), si está encendido y adónde van con él Remedy (con su usuario, sin contraseña) y Jira. De Snowflake, el usuario y, si no hay otros guardados, el rol y el warehouse de soporte. Nunca devuelve las sesiones ni el candado.

## Cómo se invoca

`rutaVerConfiguracion(almacen, version)`, desde `server/index.js`, con el fichero de configuración personal y la versión de SIA.

## De qué depende

- Compartido global: `shared/http.js` (`json`) y `shared/personal-config.js` (`cleanRemedy`, `cleanSandbox`, `SANDBOX` y `cleanSnowflake`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`servir` y `pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`, `abrirBridge`).

## Pruebas

En `pruebas/`: la ruta con un fichero falso (`rutas.test.js`: con todo guardado y sin nada) y el e2e, que lee la configuración de un bridge nuevo y comprueba que otro método da 404. No lleva mutantes: no tiene lógica propia.

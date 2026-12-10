# conectar-snowflake

El usuario de Snowflake con el que se traen las incidencias de Remedy a Métricas (se entra por SSO; el rol y el warehouse están fijados en la configuración y aquí no se tocan). Al abrir Configuración sale lo guardado; al guardar, el usuario va tal cual, una sola vez aunque se pulse dos veces; con más de 200 caracteres (sin contar los espacios de los lados, el límite del bridge) no se guarda, lo dice y lo deja escrito; y el aviso dice si se guardó o por qué no. Si no se puede leer lo guardado, también lo dice.

## Cómo se invoca

`montarConectarSnowflake({ api, configuracion })`, desde `web/src/main.js`, con la ventana de [ventana-de-configuracion](../ventana-de-configuracion/) (`onOpen`).

## De qué depende

- Bridge: `GET` y `PUT /api/config` (`snowflake.user`).
- Compartido global: `ui/dom.js` (`setStatus`), `ui/sin-repetir.js` (`sinRepetir`) y `ui/doble-clic.js` (`esUnClicDeMas`).
- El formulario está en `web/index.html`, en la sección Conexiones.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js`, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: el usuario guardado y su límite), con mutantes (`mutantes.js`), y el formulario con el DOM simulado y una API falsa (`snowflake.test.js`: leer, guardar con doble clic, sin poder guardar y con el usuario largo). Los e2e guardan con doble clic (se pide una sola vez) y prueban un usuario de 302 caracteres (no se guarda y lo dice). Las pruebas encuentran sus piezas por su marca `data-marca` (`usuario-de-snowflake`, `guardar-snowflake` y `estado-de-snowflake`).

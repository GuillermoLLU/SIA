# guardar-configuracion (bridge)

`PUT /api/config { jira?, remedy?, sandbox?, github?, snowflake? }`: guarda solo lo que viene, saneado, sin tocar lo demás del fichero; lo desconocido no se guarda. Responde `{ ok: true }`.

- **Jira**: la URL y el token, sin espacios a los lados.
- **Remedy**: la URL de su API sin espacios ni barras finales, el usuario sin espacios (como mucho 200) y la contraseña tal cual.
- **Sandbox**: `{ on }`, encendido solo con `on: true`. Si lo enciende o lo apaga frente a lo guardado, avisa a la composición (`alCambiarElSandbox(on)`), que hace que el vigía de los escalados mire ya los Jira del otro lado.
- **GitHub**: las claves con token, como mucho 20; el id, como mucho 40 caracteres, y el nombre, sin espacios y como mucho 24, o «Clave N» si no tiene; la activa tiene que existir entre ellas, o no queda ninguna.
- **Snowflake**: solo el usuario; el rol y el warehouse se quedan como estaban en el fichero (o los de soporte), aunque lleguen otros.

## Cómo se invoca

`rutaGuardarConfiguracion(almacen, alCambiarElSandbox)`, desde `server/index.js`, con el fichero de configuración personal y el `mirar` del vigía de los escalados.

## De qué depende

- Compartido global: `shared/http.js` (`json` y `readBody`) y `shared/personal-config.js` (`cleanJira` y `cleanSnowflake`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`servir` y `pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`, `abrirBridge`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: las claves de GitHub con sus límites, también un id y un nombre que no son texto, y lo que se guarda de cada cosa), con mutantes (`mutantes.js`), la ruta con un fichero falso (`rutas.test.js`) y el e2e, que guarda Jira, una clave y el usuario de Snowflake y los vuelve a leer saneados.

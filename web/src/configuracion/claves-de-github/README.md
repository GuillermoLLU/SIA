# claves-de-github

Las claves de GitHub de la skill de GitHub: varias guardadas y una activa, la que se da a los chats nuevos (para cambiar de entorno, trabajo o personal, sin volver a pegar el token). Cada clave sale con su nombre tal cual y el token tapado (el principio y el final, o puntos si es corto); la activa, marcada. Añadir una: sin token la pide, repetida no entra, con un nombre de más de 24 caracteres (sin contar los espacios de los lados, el límite del bridge) no entra y lo dice, sin nombre se llama «Clave N» y la primera queda activa. La caja del nombre no corta lo que se pega: si sobra, lo dice y lo deja escrito. Pulsar una la activa, o desactiva la activa; la × la quita (si era la activa, no queda ninguna). Cada acción se hace una sola vez aunque se pulse dos veces, y el aviso dice qué ha pasado o por qué no se pudo guardar. Si no se pueden leer las guardadas, también lo dice.

## Cómo se invoca

`montarClavesDeGithub({ api, configuracion })`, desde `web/src/main.js`, con la ventana de [ventana-de-configuracion](../ventana-de-configuracion/) (`onOpen`).

## De qué depende

- Bridge: `GET` y `PUT /api/config` (`github`: `keys` y `activeId`).
- Compartido global: `ui/dom.js` (`setStatus`), `ui/html.js` (`esc`), `ui/sin-repetir.js` (`sinRepetir`) y `ui/doble-clic.js` (`esUnClicDeMas`).
- El formulario y la lista están en `web/index.html`, en la sección Conexiones.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js`, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: tapar el token, las guardadas, añadir, el límite del nombre, quitar y activar), con mutantes (`mutantes.js`), y la lista con el DOM simulado y una API falsa (`claves.test.js`: leer, sin poder leer, añadir con doble clic, sin token, con el nombre largo, activar con doble clic y quitar sin poder guardar). El e2e añade una con doble clic (se guarda una vez y activa), añade sin token (lo pide) y la quita; otro pega un nombre de 3000 caracteres (no la añade, lo dice y no guarda nada). Las pruebas encuentran sus piezas por su marca `data-marca` (`claves-de-github`, `nombre-de-la-clave`, `token-de-github`, `anadir-clave`, `estado-de-github`, `elegir-clave` y `quitar-clave`).

## Estilos

`claves-de-github.css`: el token tapado (`.tok` y `.gh-tok`), la clave activa y su punto (`.token-list li.active`, `.pick`, `.dot` y `.name`). La lista (`.token-list`) y su aviso de vacía siguen en `web/src/style.css`, porque los usan también otras secciones.

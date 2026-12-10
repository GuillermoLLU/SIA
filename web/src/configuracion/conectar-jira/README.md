# conectar-jira

El acceso a Jira de la skill de Jira: la URL base y el token personal, que se guardan solo en esta máquina y aplican a los chats que se abran a partir de ahora. Al abrir Configuración sale lo guardado; al guardar, la URL va sin espacios ni barras finales y el token sin espacios, una sola vez aunque se pulse dos veces, y el aviso dice si se guardó o por qué no. Si no se puede leer lo guardado, también lo dice.

## Cómo se invoca

`montarConectarJira({ api, configuracion })`, desde `web/src/main.js`, con la ventana de [ventana-de-configuracion](../ventana-de-configuracion/) (`onOpen`).

## De qué depende

- Bridge: `GET` y `PUT /api/config` (`jira`).
- Compartido global: `ui/dom.js` (`setStatus`), `ui/sin-repetir.js` (`sinRepetir`) y `ui/doble-clic.js` (`esUnClicDeMas`).
- El formulario está en `web/index.html`, en la sección Conexiones.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js`, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: la URL y el token limpios y los campos de lo guardado), con mutantes (`mutantes.js`), y el formulario con el DOM simulado y una API falsa (`jira.test.js`: leer, sin poder leer, guardar con doble clic y sin poder guardar). El e2e guarda con doble clic, comprueba que se pidió una sola vez y que al volver a abrir sale lo guardado. Las pruebas encuentran sus piezas por su marca `data-marca` (`url-de-jira`, `token-de-jira`, `guardar-jira` y `estado-de-jira`).

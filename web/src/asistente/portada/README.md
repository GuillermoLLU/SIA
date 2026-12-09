# portada (web)

La portada del Chat: saluda por el nombre de pila y deja preguntar sobre tres manchas de color que se mueven despacio. Enter envía; Shift+Enter salta de línea, y mientras se compone un carácter Enter no envía. En blanco lo rechaza y lo dice debajo hasta que se escribe; con más de 200.000 caracteres lo dice en un diálogo. Los dos casos dejan lo escrito. La pregunta se envía una vez: el campo se apaga al enviarla.

Mientras el agente arranca, el saludo y lo escrito se difuminan y queda «Iniciando agente…»; al entrar la conversación se va en fundido. Con un problema, el campo se apaga y el motivo va debajo.

## Cómo se invoca

`crearPortada({ panel, nombre, dialogos, alPreguntar })`, desde [panel-de-chat](../panel-de-chat/), que la recibe de la composición. La pinta al final de `panel`. Devuelve `{ enfocar, apagar, esperar, volver, irse, esconder }`: `apagar(motivo)` la deja sin preguntar, con el motivo debajo si lo hay; `volver()` la deja otra vez y quita el motivo; y `esconder()` la quita de la vista al momento.

## De qué depende

- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirPortada` y `preguntar`) y `constantes.js` (`SIN_ARRANCAR`), en el e2e.

El aviso de un mensaje de más lo lleva aquí y en [hablar-con-el-chat](../hablar-con-el-chat/), y el aviso de que el agente arranca, aquí y en [chat-de-issue](../chat-de-issue/), cada uno con su copia.

## Estilos

`portada.css`. Cómo entra al arrancar la app lo marcan las clases de `<body>` de [arrancar](../../navegacion/arrancar/), y el hueco de la barra de arriba, `top-nav` y `brand-nav`, las de [barra-de-arriba](../../navegacion/barra-de-arriba/).

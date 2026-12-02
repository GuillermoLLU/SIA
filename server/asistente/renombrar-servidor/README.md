# renombrar-servidor (bridge)

Un texto con el nombre antiguo del servidor MCP de conocimiento (`ITX-knowledge`) cambiado por el vigente (`knowledge`). Lo nombran instrucciones ya puestas en un equipo y skills guardadas en una base.

## Cómo se invoca

`renombrarServidor(texto)`, desde `server/index.js`. La usan [carpeta-del-chat](../carpeta-del-chat/), con las instrucciones, y la bajada de las skills ([sincronizar-skills](../../conocimiento/sincronizar-skills/)), por la composición.

## De qué depende

De nada más.

El nombre del servidor (`constantes.js`) está también en [servidor-de-conocimiento](../servidor-de-conocimiento/): solo lo usan las dos.

# atender-conexion (bridge)

Atiende una conexión al socket de los chats. Con el candado echado la cierra (4423). Si no, saluda, reparte cada mensaje por su tipo a quien lo atiende y, al irse, suelta su chat, que sigue vivo.

- Los del socket reciben la conexión (`{ ws, req, abierto, empezando }`); los del chat, el chat enganchado, cuando está listo y en orden.
- Lo que no es un mensaje, o no lo atiende nadie, se ignora.
- Si abrir o reengancharse falla, se dice en ese socket, en una línea.

## Cómo se invoca

`crearAtenderConexion({ bloqueado, saludar, abiertos, delSocket, delChat })` → `(ws, req)`, desde `server/index.js`, que la llama con cada conexión. Le da el candado, [saludar](../saludar/), los chats abiertos y quién atiende cada tipo: del socket, `start` ([empezar-chat](../empezar-chat/)), `attach` ([reenganchar-chat](../reenganchar-chat/)) y `kill` ([cerrar-chat](../cerrar-chat/)); del chat, `say` ([decir-al-chat](../decir-al-chat/)), `stop` ([parar-chat](../parar-chat/)), `answer` ([contestar-al-chat](../contestar-al-chat/)) y `auth-check` ([comprobar-sesion](../comprobar-sesion/)).

## De qué depende

- Compartido de asistente: `compartido/mandar.js` (`mandar`) y `compartido/en-una-linea.js` (`enUnaLinea`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`socketFalso`, `abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

Esperar a que un chat esté listo (`ayudantes-mensajes.js`) está también en [seguir-los-chats](../seguir-los-chats/): solo lo usan las dos.

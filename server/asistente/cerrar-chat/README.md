# cerrar-chat (bridge)

Cierra un chat (`kill`): el de la conexión o, si no tiene, el que se pida, aunque lo tenga otro dispositivo. Sale de la lista y se corta en el acto, también si aún arranca. Si no está, no hace nada.

## Cómo se invoca

`crearCerrarChat(abiertos)` → `(conexion, { sessionId })`, desde `server/index.js`, con los chats abiertos, que se la da a [atender-conexion](../atender-conexion/).

## De qué depende

- Los chats abiertos, por la composición.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`, `abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

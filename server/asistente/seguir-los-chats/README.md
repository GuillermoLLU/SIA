# seguir-los-chats (bridge)

La sesión de Copilot se ha iniciado en SIA: todos los chats abiertos que la esperaban pueden seguir, y los que arrancan, al estar listos.

## Cómo se invoca

`crearSeguirLosChats({ abiertos, seguir })` → `()`, desde `server/index.js`, con los chats abiertos y [seguir-con-sesion](../seguir-con-sesion/). Se llama cuando una entrada en Copilot acaba bien.

## De qué depende

- Los chats abiertos, por la composición.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-socket.js` (`abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

Esperar a que un chat esté listo (`ayudantes.js`) está también en [atender-conexion](../atender-conexion/): solo lo usan las dos.

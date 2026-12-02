# empezar-chat (bridge)

Empieza un chat en una conexión (`start`): el de una issue si trae una y, si no, el Chat. Con uno enganchado o mientras empieza otro no hace nada, así que pedirlo dos veces abre uno. Si no se abre, la conexión puede empezar otro.

## Cómo se invoca

`crearEmpezarChat({ abrirChat, abrirChatDeIssue })` → `async (conexion, mensaje)`, desde `server/index.js`, con [abrir-chat](../abrir-chat/) y [abrir-chat-de-issue](../abrir-chat-de-issue/), que se la da a [atender-conexion](../atender-conexion/).

## De qué depende

- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

# abrir-chat-de-issue (bridge)

Abre el chat de una issue, con la vista `issues`: es uno por issue. Si ya está abierto, la conexión se engancha a él, también si aún arranca; si no, lo lanza con los datos de la issue como primer mensaje. Sin la vista, o si la issue no está en la foto, lo dice.

## Cómo se invoca

`crearAbrirChatDeIssue({ permiso, buscar, presentar, abiertos, lanzar, ponerseAlDia })` → `async (conexion, { issue, knowledge, projects })`, desde `server/index.js`, con [permiso-de-chat](../permiso-de-chat/), cómo se busca una issue en la foto y qué se le cuenta de ella a Copilot (`server/issues`, sin migrar), los chats abiertos, [lanzar-chat](../lanzar-chat/) y [ponerse-al-dia](../ponerse-al-dia/), que se la da a [empezar-chat](../empezar-chat/).

## De qué depende

- Compartido de asistente: `compartido/mandar.js` (`mandar`) y `compartido/enganchar.js` (`enganchar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`, `abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

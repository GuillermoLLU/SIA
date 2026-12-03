# abrir-chat-de-issue (bridge)

Abre el chat de una issue, con la vista `issues`: es uno por issue. Si ya está abierto, la conexión se engancha a él, también si aún arranca; si no, lo lanza con los datos de la issue como primer mensaje. Sin la vista, o si la issue no está en la foto, lo dice.

El primer mensaje (`ayudantes-issue.js`) lleva el título, el centro, la criticidad (y si está priorizada por negocio), el origen (SISU si viene de SISU, SGA si no), el estado, la categoría, la fecha, el ticket de proveedor y las enlazadas si las tiene, y lo que dice el centro, recortado a 6000 caracteres; pide a Copilot que use el conocimiento del equipo y que, de momento, conteste solo con un resumen de una línea. En la conversación se ve, en su lugar, «Vamos a trabajar la incidencia <id>: <título>».

## Cómo se invoca

`crearAbrirChatDeIssue({ permiso, foto, abiertos, lanzar, ponerseAlDia })` → `async (conexion, { issue, knowledge, projects })`, desde `server/index.js`, con [permiso-de-chat](../permiso-de-chat/), el fichero de la foto de las issues, los chats abiertos, [lanzar-chat](../lanzar-chat/) y [ponerse-al-dia](../ponerse-al-dia/), que se la da a [empezar-chat](../empezar-chat/).

## De qué depende

- Dato ajeno: la foto de las issues (`foto.json`, del dominio [incidencias](../../incidencias/)), que lee ella del fichero cada vez que se abre un chat (`ayudantes-foto.js`); si no está o no se puede leer, la issue no está.
- Compartido de asistente: `compartido/mandar.js` (`mandar`) y `compartido/enganchar.js` (`enganchar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`, `abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

En sus pruebas, `pruebas/foto.json` es la foto fija con la que se abre el chat, y el e2e la pone en el workspace del bridge.

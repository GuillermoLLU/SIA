# abrir-chat-de-issue (bridge)

Abre el chat de una issue, con la vista `issues`: es uno por issue. Si ya está abierto, la conexión se engancha a él, también si aún arranca; si no, lo lanza con los datos de la issue como primer mensaje. Sin la vista, o si la issue no está en la foto, lo dice.

El primer mensaje (`ayudantes-issue.js`) lleva el título, el centro, la criticidad (y si está priorizada por negocio), el origen (SISU si viene de SISU, SGA si no), el estado, la categoría, la fecha, el ticket de proveedor y las enlazadas si las tiene, y lo que dice el centro, recortado a 6000 caracteres; pide a Copilot que use el conocimiento del equipo y que, de momento, conteste solo con un resumen de una línea. En la conversación se ve, en su lugar, «Vamos a trabajar la incidencia <id>: <título>».

## Cómo se invoca

`crearAbrirChatDeIssue({ permiso, buscar, abiertos, lanzar, ponerseAlDia })` → `async (conexion, { issue, knowledge, projects })`, desde `server/index.js`, con [permiso-de-chat](../permiso-de-chat/), la búsqueda de una issue en la foto de las issues, los chats abiertos, [lanzar-chat](../lanzar-chat/) y [ponerse-al-dia](../ponerse-al-dia/), que se la da a [empezar-chat](../empezar-chat/).

## De qué depende

- Dato ajeno: la foto de las issues, del dominio [incidencias](../../incidencias/) (de Remedy o, sin él, del CSV), en la que busca la issue por su id (`buscar`, el `buscar` de `compartido/foto.js` de incidencias, que le da la composición) cada vez que se abre un chat; con un id que no es de una issue no la busca, y si no está en la foto, la issue no está.
- Compartido de asistente: `compartido/mandar.js` (`mandar`) y `compartido/enganchar.js` (`enganchar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`, `abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

En sus pruebas, `pruebas/foto.json` es la foto fija en la que busca la issue, y el e2e la pone en el workspace del bridge, del que la lee la foto de incidencias.

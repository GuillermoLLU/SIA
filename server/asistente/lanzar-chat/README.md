# lanzar-chat (bridge)

Lanza un chat para una conexión: elige el modo (`auto`, o `demand` si se pide) y los proyectos (los pedidos de los que ve; sin pedir ninguno, todos), lo apunta en la lista, arranca Copilot y engancha la conexión.

- Está en la lista desde que arranca (`starting`), y la conexión sabe cuál es.
- Al estar listo, se le manda el primer mensaje, si lo hay, y quien lo tenga se pone al día.
- Si Copilot no está en el equipo, o no arranca, se dice; sin su sesión, lleva a iniciarla.
- Si se cancela mientras arranca, quien lo tenga lo sabe (`gone`).
- Si la conexión se va antes de lanzarlo, no se lanza.
- Lo que diga y los cambios de modelo van a quien lo tenga en ese momento; al cerrarse, sale de la lista. Abrirse y cerrarse queda en el registro.

Un chat abierto es `{ id, chat, listo, corte, ws, meta }`: el chat de [arrancar-chat](../arrancar-chat/) (o `null` mientras arranca), la promesa de que esté listo, con qué se corta, quién lo tiene y lo que se cuenta de él en la lista.

## Cómo se invoca

`crearLanzarChat({ instalado, base, proyectosVisibles, servidor, entorno, carpeta, arrancar, enviar, ponerseAlDia, abiertos, nuevoId, registrar })` → `async (conexion, { conocimiento, proyectos, issue, primero })`, desde `server/index.js`, con si Copilot está ([encontrar-copilot](../encontrar-copilot/)), la base en uso, [proyectos-visibles](../../conocimiento/proyectos-visibles/), [servidor-de-conocimiento](../servidor-de-conocimiento/), el entorno del chat ([clave-de-los-repos](../clave-de-los-repos/) sobre las credenciales de la persona), [carpeta-del-chat](../carpeta-del-chat/), [arrancar-chat](../arrancar-chat/), [enviar-a-copilot](../enviar-a-copilot/), [ponerse-al-dia](../ponerse-al-dia/), los chats abiertos, cómo se hace un id y el registro. La usan [abrir-chat](../abrir-chat/) y [abrir-chat-de-issue](../abrir-chat-de-issue/), por la composición.

## De qué depende

- Lo que le da la composición.
- Compartido de asistente: `compartido/mandar.js` (`mandar`) y `compartido/enganchar.js` (`enganchar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`, `abiertosFalsos` y `socketFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

Lo que se cuenta del modelo de un chat (`meta`) está también en [ponerse-al-dia](../ponerse-al-dia/): solo lo usan las dos.

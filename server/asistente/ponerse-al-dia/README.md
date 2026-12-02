# ponerse-al-dia (bridge)

Lo que recibe quien se engancha a un chat: la conversación que lleva, entera, lo que está preguntando y con qué modelo y esfuerzo va, con los que hay (`meta`).

## Cómo se invoca

`ponerseAlDia(abierto)`, desde `server/index.js`, que se la da a [lanzar-chat](../lanzar-chat/), [abrir-chat-de-issue](../abrir-chat-de-issue/) y [reenganchar-chat](../reenganchar-chat/).

## De qué depende

- Compartido de asistente: `compartido/mandar.js` (`mandar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-chat.js` (`chatFalso`), `compartido/pruebas/ayudantes-socket.js` (`socketFalso` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

Lo que se cuenta del modelo (`meta`) está también en [lanzar-chat](../lanzar-chat/): solo lo usan las dos.

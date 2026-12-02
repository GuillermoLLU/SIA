# contestar-al-chat (bridge)

Contesta a lo que pregunta un chat: la opción elegida o, si propone un plan, si se aprueba (solo con un sí). La pregunta se quita, así que contestar dos veces contesta una. Una respuesta que no es un texto va vacía, y lo que no se preguntaba no contesta nada.

## Cómo se invoca

`contestarAlChat(chat, { requestId, answers, allow })`, desde `server/index.js`, que se la da a [atender-conexion](../atender-conexion/) (`answer`).

## De qué depende

- Compartido de asistente: `compartido/anotar.js` (`anotar`) y `compartido/quitar-pregunta.js` (`quitarPregunta`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

El texto de un plan rechazado está también en [parar-chat](../parar-chat/): solo lo usan las dos.

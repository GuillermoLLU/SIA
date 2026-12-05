# parar-chat (bridge)

Para un chat: lo que preguntaba se descarta, el plan que proponía se rechaza y el turno se aborta. Si Copilot no puede, se avisa en el registro.

## Cómo se invoca

`pararChat(chat)`, desde `server/index.js`, que se la da a [atender-conexion](../atender-conexion/) (`stop`) y a [decir-al-chat](../decir-al-chat/).

## De qué depende

- Compartido de asistente: `compartido/anotar.js` (`anotar`), `compartido/quitar-pregunta.js` (`quitarPregunta`) y `compartido/motivo.js` (`motivoDe`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

El texto de una pregunta descartada está también en [contar-lo-que-dice](../contar-lo-que-dice/) y el de un plan rechazado, en [contestar-al-chat](../contestar-al-chat/): cada uno lo usan solo las dos.

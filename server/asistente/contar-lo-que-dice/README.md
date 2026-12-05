# contar-lo-que-dice (bridge)

Lo que pasa en un chat, en piezas de la conversación, de los eventos que manda Copilot: lo que escribe la persona (`user`), lo que responde (`text`), cada herramienta que usa con una frase (`tool`) y lo que devuelve (`result`).

- Su pregunta (`ask_user`) es una tarjeta con sus opciones; sin opciones, su texto. Contestada, su resultado dice la pregunta y la respuesta; descartada, que lo está.
- Su intención (`report_intent`) y lo de los subagentes no se cuenta.
- El detalle de una herramienta se guarda hasta 600 caracteres y lo que devuelve, hasta 1500.
- Cuando escribe la persona, el turno está en marcha.

## Cómo se invoca

`contarLoQueDice(chat, mensaje)`, desde `server/index.js`, que se la da a [arrancar-chat](../arrancar-chat/).

## De qué depende

- Compartido de asistente: `compartido/evento.js` (`eventoDe`) y `compartido/anotar.js` (`anotar`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso` y `eventoDeCopilot`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

El texto de una pregunta descartada (`constantes.js`) está también en [parar-chat](../parar-chat/), y la tarjeta de una pregunta, en [preguntar-a-la-persona](../preguntar-a-la-persona/), que la pone cuando Copilot no dice de qué herramienta es. Qué es de un subagente está también en [seguir-el-turno](../seguir-el-turno/). Cada cosa la usan solo las dos.

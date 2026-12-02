# preguntar-a-la-persona (bridge)

Lo que Copilot pregunta a la persona en un chat: elegir o escribir (`userInput.request`) y aprobar un plan (`exitPlanMode.request`), que además se anota como una fila. Dice si lo ha atendido.

Una pregunta llega en dos partes, la petición y el aviso de qué herramienta es, en cualquier orden: se enseña al tener las dos. Si no dice de qué herramienta es, lleva su propia tarjeta.

## Cómo se invoca

`preguntarALaPersona(chat, mensaje)` → `true` o `false`, desde `server/index.js`, que se la da a [arrancar-chat](../arrancar-chat/).

## De qué depende

- Compartido de asistente: `compartido/evento.js` (`eventoDe`), `compartido/anotar.js` (`anotar`) y `compartido/contar.js` (`contar`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso` y `eventoDeCopilot`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

La tarjeta de una pregunta está también en [contar-lo-que-dice](../contar-lo-que-dice/): solo la usan las dos.

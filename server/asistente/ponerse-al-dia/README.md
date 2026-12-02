# ponerse-al-dia (bridge)

Lo que recibe quien se engancha a un chat: la conversación que lleva, entera, y lo que está preguntando.

## Cómo se invoca

`ponerseAlDia(chat, mandar)`, desde `server/index.js`, que se la da a los chats.

## De qué depende

Del chat que le dan.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (el chat falso y sus eventos) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

# enviar-lo-pendiente (bridge)

Envía a Copilot lo escrito mientras preguntaba, una vez, y para el plazo que tenía. Sin nada pendiente no hace nada.

## Cómo se invoca

`crearEnviarLoPendiente(enviar)` → `(chat)`, desde `server/index.js`, con [enviar-a-copilot](../enviar-a-copilot/). La usan [acabar-turno](../acabar-turno/) y, si el turno no acaba a tiempo, [decir-al-chat](../decir-al-chat/), por la composición.

## De qué depende

Del chat que le dan.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (el chat falso y sus eventos) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

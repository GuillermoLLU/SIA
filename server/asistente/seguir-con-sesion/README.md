# seguir-con-sesion (bridge)

La sesión de Copilot ha vuelto: la tarjeta de un chat que la esperaba dice que ya se puede seguir (`auth-state`, `ready`), una sola vez. Sin tarjeta no hace nada.

## Cómo se invoca

`seguirConSesion(chat)`, desde `server/index.js`, que se la da a [seguir-los-chats](../seguir-los-chats/), al iniciar la sesión en SIA, y a [comprobar-sesion](../comprobar-sesion/), al comprobar que ya está.

## De qué depende

- Compartido de asistente: `compartido/anotar.js` (`anotar`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

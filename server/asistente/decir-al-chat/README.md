# decir-al-chat (bridge)

Lo que escribe la persona en un chat:

- Si es un cambio de modelo, lo hace y no se envía.
- Si ya hay algo esperando, se junta con ello.
- Si Copilot pregunta y admite texto, es su respuesta.
- Si pregunta y no lo admite, o propone un plan, se para y espera a que acabe el turno, 2,5 segundos como mucho.
- Si no, se envía.

## Cómo se invoca

`crearDecirAlChat({ cambiarModelo, parar, enviar, enviarLoPendiente })` → `(chat, texto)`, desde `server/index.js`, con [cambiar-modelo](../cambiar-modelo/), [parar-chat](../parar-chat/), [enviar-a-copilot](../enviar-a-copilot/) y [enviar-lo-pendiente](../enviar-lo-pendiente/). La usan los chats, por la composición.

## De qué depende

- Compartido de asistente: `compartido/anotar.js` (`anotar`) y `compartido/quitar-pregunta.js` (`quitarPregunta`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (el chat falso y sus eventos) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

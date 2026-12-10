# decir-al-chat (bridge)

Lo que escribe la persona en un chat, sin los espacios de alrededor y hasta 200.000 caracteres; con más, se rechaza con su motivo (`notice`), y vacío no dice nada:

- Si es un cambio de modelo, lo hace y no se envía.
- Si ya hay algo esperando, se junta con ello.
- Si Copilot pregunta y admite texto, es su respuesta.
- Si pregunta y no lo admite, o propone un plan, se para y espera a que acabe el turno, 2,5 segundos como mucho.
- Si no, se envía.

## Cómo se invoca

`crearDecirAlChat({ cambiarModelo, parar, enviar, enviarLoPendiente })` → `(chat, { text })`, desde `server/index.js`, con [cambiar-modelo](../cambiar-modelo/), [parar-chat](../parar-chat/), [enviar-a-copilot](../enviar-a-copilot/) y [enviar-lo-pendiente](../enviar-lo-pendiente/). La usa [atender-conexion](../atender-conexion/) (`say`), por la composición.

## De qué depende

- Compartido de asistente: `compartido/anotar.js` (`anotar`), `compartido/contar.js` (`contar`) y `compartido/quitar-pregunta.js` (`quitarPregunta`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

El tope de un mensaje y lo que se dice si se pasa (`constantes.js`), y quitarle lo que le sobra (`ayudantes.js`), están también en [abrir-chat](../abrir-chat/): solo lo usan las dos.

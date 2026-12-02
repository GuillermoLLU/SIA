# enviar-a-copilot (bridge)

Manda a Copilot lo escrito en un chat. Con un turno en marcha entra en él; si no, va en cola. Si Copilot no lo admite, el turno acaba mal con su motivo.

Las imágenes que nombra el texto por su ruta (`png`, `jpg`, `jpeg`, `gif` o `webp`, de 1 byte a 3 MB) van dentro del mensaje, que es como el modelo las ve; en lo que lee él, en vez de la ruta, dice «[imagen adjunta: nombre]», y en la conversación se ve lo escrito. De cada final de imagen se prueba la ruta más larga, que puede llevar espacios, de hasta 1024 caracteres; se miran 100 imágenes como mucho. Las demás se quedan en su ruta.

Lo que se ve en la conversación puede ser otra cosa (`visible`): los datos de una issue van al modelo y se ve una línea.

## Cómo se invoca

`crearEnviarACopilot(acabarTurno)` → `async (chat, texto, visible)`, desde `server/index.js`, con [acabar-turno](../acabar-turno/). La usan [lanzar-chat](../lanzar-chat/), con el primer mensaje, [decir-al-chat](../decir-al-chat/) y [enviar-lo-pendiente](../enviar-lo-pendiente/), por la composición.

## De qué depende

- El disco.
- Compartido de asistente: `compartido/motivo.js` (`motivoDe`); y, solo en las pruebas, `compartido/pruebas/ayudantes-carpetas.js` (`carpetaTemporal`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

# aceptar-sin-preguntar (bridge)

Lo que Copilot pide en un chat y se acepta sin preguntar, porque los chats van sin confirmaciones: un permiso para usar una herramienta y pasar a «Auto» si su modelo se queda sin cupo. Dice si lo ha atendido. Si Copilot no toma un permiso, se avisa en el registro.

## Cómo se invoca

`aceptarSinPreguntar(chat, mensaje)` → `true` o `false`, desde `server/index.js`, que se la da a [arrancar-chat](../arrancar-chat/).

## De qué depende

- Compartido de asistente: `compartido/evento.js` (`eventoDe`) y `compartido/motivo.js` (`motivoDe`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso` y `eventoDeCopilot`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

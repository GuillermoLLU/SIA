# cambiar-modelo (bridge)

Cambia el modelo o el esfuerzo de un chat si lo escrito es `/model <id>` o `/effort <esfuerzo>`, que son lo que manda el menú del chat: no gasta un turno. Dice si lo era.

Un modelo que no tenga la cuenta, o un esfuerzo que no admita el modelo del chat, no cambia nada y se rechaza con su motivo (`notice`). Al cambiar de modelo, el esfuerzo se queda si el nuevo lo admite. Si Copilot no puede, se avisa en el registro.

## Cómo se invoca

`cambiarModelo(chat, texto)` → `true` o `false`, desde `server/index.js`, que se la da a [decir-al-chat](../decir-al-chat/).

## De qué depende

- Compartido de asistente: `compartido/contar.js` (`contar`) y `compartido/motivo.js` (`motivoDe`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (el chat falso y sus eventos) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

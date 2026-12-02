# acabar-turno (bridge)

Acaba el turno de un chat: deja de estar ocupado, olvida lo que preguntaba, lo cuenta (`turn`), si ha acabado mal avisa del fallo, y envía lo que esperaba.

## Cómo se invoca

`crearAcabarTurno({ avisarDelFallo, enviarLoPendiente })` → `(chat, { error, text })`, desde `server/index.js`, con [avisar-del-fallo](../avisar-del-fallo/) y [enviar-lo-pendiente](../enviar-lo-pendiente/). La usan [seguir-el-turno](../seguir-el-turno/) y [enviar-a-copilot](../enviar-a-copilot/), por la composición.

## De qué depende

- Compartido de asistente: `compartido/contar.js` (`contar`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (el chat falso y sus eventos) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

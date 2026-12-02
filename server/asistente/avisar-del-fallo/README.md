# avisar-del-fallo (bridge)

Lo que se ve en la conversación cuando un turno acaba mal.

- Si lo que dijo Copilot habla de la sesión, una tarjeta que lleva a iniciarla (`auth`), con lo que dijo, sin su «run /login», y lo último que se le mandó, para reenviarlo. Si en el equipo sí hay sesión, la tarjeta lo dice (`auth-state`, `logged`).
- Si no, su motivo, salvo que ya lo haya dicho él en las tres últimas piezas. Copilot no siempre dice que es por la sesión: si en el equipo no la hay, debajo va la tarjeta.

Lo que se escriba después deja la tarjeta atrás, y entonces ya no se toca.

## Cómo se invoca

`crearAvisarDelFallo(verCuenta)` → `(chat, texto)`, desde `server/index.js`, con [cuenta-de-copilot](../cuenta-de-copilot/). La usa [acabar-turno](../acabar-turno/), por la composición.

## De qué depende

- Compartido de asistente: `compartido/anotar.js` (`anotar`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (el chat falso y sus eventos) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

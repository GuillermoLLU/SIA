# seguir-el-turno (bridge)

Cómo va el turno de un chat, de los eventos que manda Copilot: lo que escribe, por tandas de 60 milisegundos; que está pensando, un aviso cada 400 como mucho; que ha empezado; con qué modelo contesta de verdad; que ha cambiado de modelo o de esfuerzo; y que ha acabado, bien (`session.idle`) o mal (`session.error`). Tras un error, el `session.idle` de detrás sobra. Lo que hace un subagente no cuenta.

## Cómo se invoca

`crearSeguirElTurno(acabarTurno)` → `(chat, mensaje)`, desde `server/index.js`, que la crea con [acabar-turno](../acabar-turno/) y se la da a [arrancar-chat](../arrancar-chat/).

## De qué depende

- Compartido de asistente: `compartido/evento.js` (`eventoDe`) y `compartido/soltar-texto.js` (`soltarTexto`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso` y `eventoDeCopilot`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

Qué es de un subagente está también en [contar-lo-que-dice](../contar-lo-que-dice/): solo lo usan las dos.

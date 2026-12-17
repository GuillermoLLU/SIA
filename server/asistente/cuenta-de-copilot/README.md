# cuenta-de-copilot (bridge)

La cuenta con la que corre Copilot y lo gastado de su cupo: `{ ok, loggedIn, login, via, usage }`, o `{ ok: false, loggedIn: false, error }` si no se puede saber. La pregunta a su CLI en su modo programable (JSON-RPC con cabecera `Content-Length`): saluda (`connect` o, si no lo conoce, `ping`), pide la sesión (`auth.getStatus`) y, si la hay, el cupo (`account.getQuota`). Cada respuesta se espera 20 segundos como mucho; sin el cupo, da la cuenta igual. Al acabar cierra el CLI.

Lo gastado es del cupo que tenga tope: las peticiones premium en los planes de pago y, si no, las de chat. `resetsAt` es cuándo se renueva, si es en el futuro.

Si se pide mientras ya se está preguntando, da la misma respuesta.

## Cómo se invoca

`crearCuentaDeCopilot(lanzar)` → `()`, desde `server/index.js`, con cómo se lanza Copilot. La usan [ver-cuenta-de-copilot](../ver-cuenta-de-copilot/), [avisar-del-fallo](../avisar-del-fallo/) y [comprobar-sesion](../comprobar-sesion/), por la composición.

## De qué depende

- El CLI de Copilot, por lo que le da la composición.
- Compartido de asistente: el motivo de un fallo (`compartido/motivo.js`); y, solo en las pruebas, el proceso falso (`compartido/pruebas/ayudantes.js`).

Cómo se le pide y se espera su respuesta (`peticiones.js` y `preguntar.js`) es parecido a lo de [salir-de-copilot](../salir-de-copilot/), con otro formato de mensajes: solo lo usan las dos, así que cada una lleva lo suyo. El formato de los mensajes y los argumentos del modo programable son del compartido de asistente (`compartido/tramas.js` y `compartido/constantes.js`, `MODO_PROGRAMABLE`), que usan también arrancar-chat y traducir-con-copilot.

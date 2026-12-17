# arrancar-chat (bridge)

Arranca un chat con Copilot: lanza su CLI en su modo programable (`--headless --stdio`, JSON-RPC con cabecera `Content-Length`), lo saluda (`connect` o, si no lo conoce, `ping`), mira que haya sesión, crea la del chat con su carpeta y su servidor de conocimiento, le da todos los permisos y pone el modelo. Da el chat cuando está listo, con 45 segundos como mucho. Se cierra con la señal que se le da (`senal`), también mientras arranca.

- Sin sesión de Copilot falla con `sinSesion`. Si no puede arrancar, falla con el motivo. En los dos casos cierra Copilot.
- Los modelos son los de la sesión o, si no los da, los de la cuenta, sin los desactivados. Se empieza con «auto» o, si no está, con el primero.
- Si no puede dar los permisos o poner el modelo, se avisa en el registro y sigue.
- Las herramientas de GitHub que trae Copilot van apagadas (`--disable-builtin-mcps`): usarían su cuenta, y en SIA los repos van con la clave de la persona.
- Lo que pida o avise Copilot se reparte entre quienes lo atienden, en orden; lo de otra sesión, y lo que no atienda nadie, se niega.
- Lo que Copilot diga de problemas por su salida de errores va al registro, en una línea.

Un chat es un objeto con lo que lleva (`piezas`), lo que pregunta (`preguntas`), su modelo, cómo va su turno, cómo hablar con Copilot (`pedir`, `responder`, `negar`) y sus salidas (`mandar` a quien lo mira y `alCambiar` su modelo o su esfuerzo). Es lo que reciben las demás features de la conversación (`chat-nuevo.js`).

## Cómo se invoca

`crearArrancarChat({ orden, spawn, atienden })` → `async ({ argumentos, cwd, env, sessionId, mcp, senal, mandar, alCambiar, alCerrar })`, desde `server/index.js`, con [orden-de-copilot](../orden-de-copilot/) y quienes atienden lo que llega, en orden: [contar-lo-que-dice](../contar-lo-que-dice/), [preguntar-a-la-persona](../preguntar-a-la-persona/), [aceptar-sin-preguntar](../aceptar-sin-preguntar/) y [seguir-el-turno](../seguir-el-turno/). La usa [lanzar-chat](../lanzar-chat/), por la composición.

## De qué depende

- El CLI de Copilot.
- Compartido de asistente: `compartido/motivo.js` (`motivoDe`) y `compartido/en-una-linea.js` (`enUnaLinea`); y, solo en las pruebas, `compartido/pruebas/ayudantes.js` (`procesoFalso`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-chat.js` (`chatFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

El formato de los mensajes y los argumentos del modo programable son del compartido de asistente (`compartido/tramas.js` y `compartido/constantes.js`, `MODO_PROGRAMABLE`), que usan también cuenta-de-copilot y traducir-con-copilot.

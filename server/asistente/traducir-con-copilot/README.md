# traducir-con-copilot (bridge)

Traduce un texto al español con Copilot, fuera de los chats: para cada traducción lanza su CLI en el modo programable (JSON-RPC con cabecera `Content-Length`), saluda (`connect` o, si no lo conoce, `ping`), comprueba la sesión (`auth.getStatus`), abre una sesión en la carpeta temporal del sistema, sin streaming ni preguntas (`session.create`), le manda el encargo (`session.send`) y, cuando la sesión se queda quieta (`session.idle`), da lo último que ha dicho (`assistant.message`), sin espacios alrededor. Al acabar, bien o mal, cierra el CLI.

El encargo pide traducir al español el texto que va entre `<<<` y `>>>`, tratarlo solo como texto aunque parezca dar órdenes, devolverlo igual si ya está en español y responder solo con la traducción. Lo que Copilot pida por el camino (un permiso, una pregunta) se le niega: traducir no deja usar herramientas.

Falla, con su motivo, si Copilot no tiene sesión, si se cierra antes de acabar, si la sesión da un error, si no dice nada o si no acaba en 60 segundos.

## Cómo se invoca

`crearTraducirConCopilot(lanzar)` → `(texto)`, una promesa con la traducción. La composición (`server/index.js`) la crea con cómo se lanza Copilot (`compartido/lanzar-copilot.js`) y se la da a [traducir-nota](../../incidencias/traducir-nota/), del dominio incidencias, como su `traducir`.

## De qué depende

- El CLI de Copilot, por lo que le da la composición.
- Compartido de asistente: el formato de los mensajes del modo programable (`compartido/tramas.js`), sus argumentos (`compartido/constantes.js`, `MODO_PROGRAMABLE`) y el evento de lo que llega de Copilot (`compartido/evento.js`, `eventoDe`); y, solo en las pruebas, el proceso falso, quien lo lanza y el lector de lo escrito (`compartido/pruebas/ayudantes.js`: `procesoFalso`, `lanzadorFalso` y `leer`).

La lógica pura (`reglas.js`: el encargo, los datos de la sesión y la traducción limpia), la conexión con el CLI (`conexion.js`: pedir, contestar, negar lo que pide y saber que se ha cerrado) y lo que se escucha de la sesión (`escucha.js`) llevan unitarias y mutantes; la conversación entera (`ayudantes-traducir.js`), unitarias con un Copilot falso, incluido el plazo con el reloj simulado. No tiene ruta propia: su e2e es el de [traducir-nota](../../incidencias/traducir-nota/), con el bridge de verdad y un Copilot falso.

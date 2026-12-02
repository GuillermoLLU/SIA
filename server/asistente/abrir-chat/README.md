# abrir-chat (bridge)

Abre el Chat, con la vista `chat`: lo lanza con el modo y los proyectos pedidos y, si trae una pregunta, con ella como primer mensaje, de hasta 200.000 caracteres. Sin la vista, o con una pregunta de más, lo dice y no lo lanza.

## Cómo se invoca

`crearAbrirChat({ permiso, lanzar })` → `async (conexion, { knowledge, projects, prompt })`, desde `server/index.js`, con [permiso-de-chat](../permiso-de-chat/) y [lanzar-chat](../lanzar-chat/), que se la da a [empezar-chat](../empezar-chat/). Da el chat cuando está listo, o nada.

## De qué depende

- Compartido de asistente: `compartido/mandar.js` (`mandar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

El tope de un mensaje y lo que se dice si se pasa (`constantes.js`), y quitarle lo que le sobra (`ayudantes.js`), están también en [decir-al-chat](../decir-al-chat/): solo lo usan las dos.

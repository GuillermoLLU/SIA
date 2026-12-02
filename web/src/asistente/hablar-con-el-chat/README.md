# hablar-con-el-chat (web)

La conexión de un chat con el bridge, por su socket, y su conversación. Reparte lo que llega: lo de la conversación, a ella si está a la vista; lo del chat (que saluda, arranca, empieza, termina, falta, falla o dice si hay sesión), a quien la abre; y los avisos, en un diálogo. Lo que no entiende lo deja pasar.

Lo que hace la persona (decir, detener, contestar, decidir, comprobar la sesión) se manda por el socket; si no hay conexión, se dice y no se da por mandado. Un mensaje de más de 200.000 caracteres también se dice.

## Cómo se invoca

`crearHablar({ direccion, dialogos, montarConversacion })`, desde `web/src/main.js`, da cómo abrir una conexión: `hablar(al)`, que usan [panel-de-chat](../panel-de-chat/) y [chat-de-issue](../chat-de-issue/), que la reciben de la composición. `direccion()` es la del socket, con la sesión. `al` lleva, los que hagan falta, `abrir`, `saludar`, `arrancar`, `empezar`, `terminar`, `faltar`, `fallar`, `comprobar` y `caer(código)`.

Devuelve `{ mandar, mostrar, abierta, vista, soltar }`: `mandar(mensaje)` dice si se ha mandado; `mostrar(opciones)` monta la [conversacion](../conversacion/), una sola vez por conexión; `vista()` es la montada; `soltar()` la quita y cierra el socket sin avisar.

## De qué depende

- El bridge: el socket de los chats ([atender-conexion](../../../../server/asistente/atender-conexion/)).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`, `conCortes` y `escribir`), en el e2e.

El aviso de un mensaje de más lo lleva aquí y en [portada](../portada/), y el de que no hay conexión, aquí y en [panel-de-chat](../panel-de-chat/), cada uno con su copia.

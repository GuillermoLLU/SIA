# seguir-los-chats (web)

Sigue la lista de los chats abiertos por un socket propio, siempre conectado, aunque todos los tenga otra ventana: la recibe al conectarse y cada vez que cambia. Si se cae, se vuelve a conectar a los 3 segundos; con el candado echado, al quitarlo. Al volver el foco, la red o la pestaña se rehace, como mucho cada 10 segundos: tras suspender el equipo puede quedar medio abierto sin dar error. Por él se cierra un chat que no tiene esta ventana.

## Cómo se invoca

`seguirLosChats({ direccion, alSaber, alBloquear })`, desde [chat](../chat/), que la recibe de la composición. `alSaber(lista)` recibe los chats y `alBloquear()` pide el PIN y acaba al quitarse el candado. Devuelve `{ matar }`: `matar(id)` cierra un chat.

## De qué depende

- El bridge: el socket de los chats ([saludar](../../../../server/asistente/saludar/), [seguir-los-chats](../../../../server/asistente/seguir-los-chats/) y [cerrar-chat](../../../../server/asistente/cerrar-chat/)).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`, `abrirPortada`, `conCortes`, `enOtraPestana` y `preguntar`), en el e2e.

El código del candado lo lleva aquí y en [panel-de-chat](../panel-de-chat/), y cómo se lee un mensaje, aquí y en [hablar-con-el-chat](../hablar-con-el-chat/), cada uno con su copia.

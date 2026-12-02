# panel-de-chat (web)

Un chat del Chat en esta ventana: su conexión, su portada y su conversación. La pregunta de la portada lo abre, con conocimiento autónomo y todos los proyectos de la persona; al estar listo, entra la conversación con la pregunta ya puesta. Si Copilot no está instalado, la portada lo dice; si no tiene sesión, un diálogo lleva a iniciarla, y si falla, lo dice. Si se queda sin chat, sobra.

Uno que ya existe se reengancha y recibe lo que lleva. Si lo tiene otra ventana, queda pasivo: «Este chat está abierto en otro dispositivo», con el botón que lo trae. Lo escrito a medias en su caja sigue al traerlo o al reengancharse. Si cae la conexión queda perdido (o caído, si aún está en la portada) hasta que la lista de chats diga qué hacer. Terminado, la caja se apaga y se deja leer.

El foco no se quita a quien escribe en otro campo.

## Cómo se invoca

`crearPanel(opciones)`, desde [chat](../chat/), que lo recibe de la composición. Lo pinta en `pila`; con `remoto` es uno que ya existe (`abriendo`, si aún arranca; `pasivo`, si lo tiene otra ventana). Avisa con `alSaludar`, `alCambiar`, `alCaer`, `alSobrar`, `alFaltar`, `alCerrar`, `alPedirTraer`, `alBloquear`, `alEntrar`, `alAdjuntar` y `alPedirSkills`.

Devuelve `{ estado, mostrar, enfocar, conectar, reenganchar, pasarAPasivo, darPorMuerto, admiteOrdenes, ordenar, destino, matar, quitar }`: `ordenar(texto)` dice si se ha mandado, `destino()` es a quién van los adjuntos y `matar()` pide al bridge cerrarlo y dice si ha podido.

## De qué depende

- [hablar-con-el-chat](../hablar-con-el-chat/) y [portada](../portada/), que le da la composición.
- El bridge: abre, reengancha y cierra los chats ([empezar-chat](../../../../server/asistente/empezar-chat/), [reenganchar-chat](../../../../server/asistente/reenganchar-chat/) y [cerrar-chat](../../../../server/asistente/cerrar-chat/)).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-e2e.js` (`abrirSia`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`, `abrirPortada`, `conCortes`, `enOtraPestana`, `escribir` y `preguntar`) y `constantes.js` (`QUIEN_CHATEA` y `SIN_ARRANCAR`), en el e2e.

El aviso de que no hay conexión lo lleva aquí y en [hablar-con-el-chat](../hablar-con-el-chat/); el de que Copilot no está instalado, aquí y en [chat-de-issue](../chat-de-issue/), y el código del candado, aquí y en [seguir-los-chats](../seguir-los-chats/), cada uno con su copia.

## Estilos

`panel-de-chat.css`.

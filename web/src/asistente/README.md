# asistente (web)

La mitad web del dominio asistente: lo que se ve y se hace en la web con Copilot. La otra mitad, en el bridge, está en [server/asistente](../../../server/asistente/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [cuenta-de-copilot](cuenta-de-copilot/) | La cuenta de Copilot y lo gastado, iniciar sesión por código de dispositivo y cerrarla | Configuración → Proveedores IA |
| [chat](chat/) | Los chats de esta ventana: cuál se ve, los que se recuperan y los que se cierran | La vista Chat |
| [portada](portada/) | Saluda y deja preguntar | El Chat, antes de abrir uno |
| [panel-de-chat](panel-de-chat/) | Un chat en esta ventana: su conexión, su portada y su conversación, o que lo tiene otra | El Chat |
| [seguir-los-chats](seguir-los-chats/) | La lista de los chats abiertos, siempre al día | El Chat |
| [chat-de-issue](chat-de-issue/) | La resolución asistida por IA de una issue | La pantalla de trabajo de una issue |
| [hablar-con-el-chat](hablar-con-el-chat/) | La conexión de un chat con el bridge y su conversación | El Chat y el chat de una issue |
| [conversacion](conversacion/) | La conversación de un chat, con las piezas de abajo | El Chat y el chat de una issue |
| [hilo](hilo/) | Lo dicho: lo de la persona, lo de Copilot y sus herramientas | La conversación |
| [en-directo](en-directo/) | Lo que Copilot hace ahora: lo que escribe o en qué está | La conversación, debajo del hilo |
| [contestar-a-copilot](contestar-a-copilot/) | Contestar lo que Copilot pregunta y decidir sus planes | La conversación, en el hilo |
| [sin-sesion](sin-sesion/) | El aviso de que Copilot no tiene sesión y qué hacer | La conversación, en el hilo |
| [caja-de-escribir](caja-de-escribir/) | Escribir a Copilot, con sus adjuntos, y detenerlo | La conversación, abajo |
| [elegir-modelo](elegir-modelo/) | Con qué modelo y esfuerzo va y cómo cambiarlos | La conversación, bajo la caja |
| [esconder-la-caja](esconder-la-caja/) | Esconder la caja al subir por el hilo | La conversación |
| [buscar-en-la-conversacion](buscar-en-la-conversacion/) | Buscar en la conversación | ⌘F o Ctrl+F |
| [adjuntar](adjuntar/) | Subir lo que se elige, se pega o se arrastra y ponerlo en la caja | El Chat y el chat de una issue |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, Configuración, los avisos y los diálogos). Une la conversación con sus piezas y se la da a hablar-con-el-chat, y esta, con adjuntar, al Chat y al chat de una issue. Al Chat le da además el panel, la portada y cómo seguir la lista, y qué hacer con el candado, con las skills que llegan y con lo primero que se ve; y a la paleta de skills, si el Chat admite órdenes y cómo mandarle una. El chat de una issue se lo da, al montar la mesa de Issues, a abrir-la-issue (`web/src/incidencias`), con el origen de cada una.

## Compartido

`compartido/`, lo que usan tres o más features de esta mitad:

- `markdown.js` (`MARKDOWN`), con `ayudantes-markdown.js`, `constantes.js` y `markdown.css`: el Markdown de Copilot, a HTML. El HTML que traiga se enseña como texto, los enlaces solo pueden ser http(s) o mailto y se abren fuera, y de una imagen queda su texto. Lo usan hilo, en-directo y contestar-a-copilot.
- `pruebas/`: sus unitarias con sus mutantes y el arnés de los e2e de un chat. `ayudantes-e2e.js` da, sobre el Copilot falso del compartido global (`ui/pruebas/ayudantes-e2e-copilot.js`, `abrirConCopilot`), `abrirPortada(t, respuestas)`, en el Chat, `abrirChat(t, respuestas)`, que además abre un chat, y `preguntar`, `escribir`, `enOtraPestana` y `conCortes`, para cortar la conexión. El Copilot falso (`ui/pruebas/copilot-falso.js`, con `ayudantes-copilot.js` y `ayudantes-tramas.js`, en el compartido global porque también lo usa el e2e de paleta-de-skills, del dominio conocimiento) habla el protocolo de su SDK: repite lo que se le dice y, si es un guion (una lista en JSON de eventos, peticiones y «salir», que lo cierra), lo hace; a lo que se le pide contesta con esas respuestas, por método, y no contesta a lo que las tenga en `null` hasta que cambien (`SIN_ARRANCAR`, un chat que no acaba de arrancar); `responder(respuestas)` las cambia con SIA abierto; lo que recibe lo dan `recibido()` y `dichos()`, y los que se han lanzado, `lanzados()`. Lo usan todas las features menos cuenta-de-copilot.

Lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

No guarda nada en el navegador. La conversación vive en el bridge mientras el chat esté abierto y los adjuntos, en el workspace de este equipo. La sesión de Copilot la guarda su CLI en este equipo, y la lee y la cambia el bridge.

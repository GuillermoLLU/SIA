# asistente (web)

La mitad web del dominio asistente: lo que se ve y se hace en la web con Copilot. Se migra feature a feature desde las carpetas sueltas de `web/src/` (`chat/` y `settings/`); la otra mitad, en el bridge, está en [server/asistente](../../../server/asistente/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [cuenta-de-copilot](cuenta-de-copilot/) | La cuenta de Copilot y lo gastado, iniciar sesión por código de dispositivo y cerrarla | Configuración → Proveedores IA |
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

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, Configuración, los avisos y los diálogos). Une la conversación con sus piezas y la pasa, con adjuntar, al Chat (`web/src/chat`) y al chat de una issue (`web/src/issues`), que son quienes hablan con el bridge por el socket y tienen los diálogos.

## Compartido

`compartido/`, lo que usan tres o más features de esta mitad:

- `markdown.js` (`MARKDOWN`), con `ayudantes-markdown.js`, `constantes.js` y `markdown.css`: el Markdown de Copilot, a HTML. El HTML que traiga se enseña como texto, los enlaces solo pueden ser http(s) o mailto y se abren fuera, y de una imagen queda su texto. Lo usan hilo, en-directo y contestar-a-copilot.
- `pruebas/`: sus unitarias con sus mutantes y el arnés de los e2e de un chat. `ayudantes-e2e.js` da `abrirPortada(t)`, que abre SIA en el Chat con un Copilot falso, `abrirChat(t, respuestas)`, que además abre un chat, y `escribir(pagina, texto)`. El Copilot falso (`copilot-falso.js`, con `ayudantes-copilot.js` y `ayudantes-tramas.js`) habla el protocolo de su SDK: repite lo que se le dice y, si es un guion (una lista en JSON de eventos, peticiones y «salir», que lo cierra), lo hace; a lo que se le pide contesta con esas respuestas, por método, que `responder(respuestas)` cambia con el chat abierto; lo que recibe lo dan `recibido()` y `dichos()`. Lo usan todas las features de la conversación y adjuntar.

Lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

No guarda nada en el navegador. La conversación vive en el bridge mientras el chat esté abierto y los adjuntos, en el workspace de este equipo. La sesión de Copilot la guarda su CLI en este equipo, y la lee y la cambia el bridge.

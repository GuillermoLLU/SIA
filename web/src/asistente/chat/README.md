# chat (web)

La vista Chat: los chats de esta ventana, uno a la vista. Al arrancar enseña la portada; si ya hay chats abiertos (una recarga, otra ventana), se reengancha a los libres y deja pasivos los que tiene otra.

Con cada lista de chats decide qué hacer con los suyos: reenganchar el que se perdió y está libre, dejar pasivo el que tiene otra ventana, dar por terminado el que ya no está, quitar el pasivo que se cerró y reconectar la portada que se cayó. Los que se abren en otra ventana aparecen aquí pasivos, sin quitar el que se está viendo. Los de una issue no cuentan: viven en su pantalla. Los cerrados aquí no vuelven mientras el bridge los termina, y el que se cierra sin conexión se vuelve a pedir cerrar con cada lista, hasta que deja de estar. Si al cargar no hay conexión, la portada lo dice y, al volver, se conecta y deja preguntar.

«Nuevo chat» pide confirmarlo, salvo que haya terminado, cierra el chat y vuelve a la portada. Las órdenes (la paleta de skills) van al chat que se ve, si está en marcha y conectado; lo que se adjunta, también.

## Cómo se invoca

`montarChat({ casa, pila, api, direccion, dialogos, nombre, hablar, crearPanel, crearPortada, crearAdjuntar, seguirLosChats, alBloquear, alTenerSkills, alPintarPrimero, alEntrar, alPedirSkills })`, desde `web/src/main.js`, sobre `#view-chat` y `#chat-stack` de `index.html`. `alTenerSkills(skills)` recibe las de la paleta y `alPintarPrimero('hero' | 'chat')`, qué se ve primero. Devuelve `{ admiteOrdenes, ordenar, enfocar }`: los dos primeros, para la [paleta-de-skills](../../conocimiento/paleta-de-skills/).

## De qué depende

- [panel-de-chat](../panel-de-chat/), [portada](../portada/), [hablar-con-el-chat](../hablar-con-el-chat/), [seguir-los-chats](../seguir-los-chats/) y [adjuntar](../adjuntar/), que le da la composición.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`, `abrirPortada`, `conCortes`, `enOtraPestana`, `escribir` y `preguntar`) y `constantes.js` (`QUIEN_CHATEA` y `SIN_ARRANCAR`), en el e2e; y del compartido global, `ui/pruebas/ayudantes-e2e-copilot.js` (`abrirConCopilot`).

## Estilos

`chat.css`.

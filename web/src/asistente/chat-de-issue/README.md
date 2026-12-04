# chat-de-issue (web)

La resolución asistida por IA de una issue: un chat ligado a ella, uno por issue. Si ya está abierto se reengancha con lo que lleva, aunque lo tenga otra ventana; si no, un botón lo abre con conocimiento autónomo y solo el proyecto del origen de la issue, una vez aunque se pulse varias. Si Copilot no está instalado, no se conoce ese proyecto o no cargan los proyectos, el botón se apaga y lo dice.

Mientras arranca dice «Iniciando agente…» y, ya en pie, «Leyendo la issue…»: el bridge le manda sus datos como primer mensaje. La conversación es la del Chat, sin skills ni «Nuevo chat». Salir de la issue no lo cierra: solo suelta la conexión. Si termina, falla o se pierde antes de empezar, lo dice y ofrece iniciar otra, una vez aunque se pulse varias; si se pierde con la conversación a la vista, lo dice en ella.

## Cómo se invoca

`montarChatDeIssue({ casa, issue, origen, api, dialogos, hablar, crearAdjuntar, alEntrar })`, desde `web/src/main.js`, que se lo da a la mesa de issues (`web/src/issues`), y esta a [abrir-la-issue](../../incidencias/abrir-la-issue/), que lo monta en el hueco de la pantalla de trabajo al abrir una issue y lo suelta al abrir otra o volver al panel. `issue` es su id y `origen`, SGA o SISU. Al abrirse la conversación lanza en `casa` el evento `chat-open`, para que la pantalla le deje sitio. Devuelve `{ dispose }`, para soltarlo al salir.

## De qué depende

- [hablar-con-el-chat](../hablar-con-el-chat/) y [adjuntar](../adjuntar/), que le da la composición.
- El bridge: `GET /api/access/projects`, los proyectos que ve quien llama, del dominio conocimiento ([listar-proyectos-visibles](../../../../server/conocimiento/listar-proyectos-visibles/)), por el cliente que le pasa la app; y el chat ([empezar-chat](../../../../server/asistente/empezar-chat/), [abrir-chat-de-issue](../../../../server/asistente/abrir-chat-de-issue/) y [reenganchar-chat](../../../../server/asistente/reenganchar-chat/)).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`conCortes`, `enOtraPestana` y `escribir`) y `constantes.js` (`SIN_ARRANCAR`), en el e2e; y del compartido global, `ui/pruebas/ayudantes-e2e-copilot.js` (`abrirConCopilot`).

El aviso de que el agente arranca lo lleva aquí y en [portada](../portada/), y el de que Copilot no está instalado, aquí y en [panel-de-chat](../panel-de-chat/), cada uno con su copia.

## Estilos

`chat-de-issue.css`.

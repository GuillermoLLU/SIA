# reenganchar-chat (bridge)

Engancha una conexión a un chat abierto (`attach`), con la vista que le toca, y la pone al día si ya está listo. El que lo tenía lo suelta (4409). Si el chat ya no está lo dice (`gone`), y sin permiso también. Si mientras se mira el permiso la conexión se cierra o el chat termina, no engancha nada.

## Cómo se invoca

`crearReengancharChat({ permiso, abiertos, ponerseAlDia })` → `async (conexion, { sessionId })`, desde `server/index.js`, con [permiso-de-chat](../permiso-de-chat/), los chats abiertos y [ponerse-al-dia](../ponerse-al-dia/), que se la da a [atender-conexion](../atender-conexion/).

## De qué depende

- Compartido de asistente: `compartido/mandar.js` (`mandar`) y `compartido/enganchar.js` (`enganchar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-socket.js` (`conexionFalsa`, `abiertosFalsos` y `abiertoFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

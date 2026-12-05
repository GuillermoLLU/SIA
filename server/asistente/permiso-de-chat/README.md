# permiso-de-chat (bridge)

Si quien está en una conexión puede abrir o reengancharse a un chat: si tiene la vista que se pide, `chat` para el Chat e `issues` para el de una issue. Se mira cada vez, con el token de su dirección. Si la sesión no se puede mirar, no puede.

## Cómo se invoca

`crearPermisoDeChat(auth)` → `async (req, vista)`, desde `server/index.js`, con las sesiones de acceso. La usan [abrir-chat](../abrir-chat/), [abrir-chat-de-issue](../abrir-chat-de-issue/) y [reenganchar-chat](../reenganchar-chat/), por la composición.

## De qué depende

- Las sesiones de acceso, por la composición.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

De dónde sale el token (`ayudantes.js`) está también en [aceptar-conexion](../aceptar-conexion/): solo lo usan las dos.

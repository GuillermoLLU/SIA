# aceptar-conexion (bridge)

Si se acepta una conexión al socket de los chats: solo desde este equipo y con la sesión de SIA iniciada. El token va en la dirección (`?a=`), porque un WebSocket del navegador no lleva cabeceras propias. Si la sesión no se puede mirar, o la dirección no vale, no se acepta.

## Cómo se invoca

`crearAceptarConexion({ auth, deEsteEquipo })` → `async (req)`, desde `server/index.js`, con las sesiones de acceso y cómo saber si una petición es de este equipo. Se llama antes de abrir cada conexión: si da `false`, responde 401.

## De qué depende

- Las sesiones de acceso, por la composición.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirSocket`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

De dónde sale el token (`ayudantes.js`) está también en [permiso-de-chat](../permiso-de-chat/), que no mira si la dirección vale: solo lo usan las dos.

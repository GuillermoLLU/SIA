# sin-sesion (web)

El aviso, dentro de la conversación, de que Copilot no tiene sesión iniciada. Si falta, lleva a Configuración → Proveedores IA y deja decir que ya está, que se comprueba una vez cada 4 segundos. Si en el equipo sí la hay pero el chat no ha podido usarla, dice qué hacer y lo que dijo Copilot. Cuando ya está, ofrece reenviar el mensaje que no llegó, una vez. Con algo escrito o un aviso más nuevo detrás, queda en una línea sin botones.

## Cómo se invoca

`crearSinSesion({ alEntrar, alComprobar, alReenviar })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. `alReenviar(mensaje)` devuelve si se ha enviado. Devuelve `{ html, alPulsar }`, la tarjeta de las filas `sin-sesion` de [hilo](../hilo/).

## De qué depende

- El bridge da el aviso y su estado ([avisar-del-fallo](../../../../server/asistente/avisar-del-fallo/) y [seguir-con-sesion](../../../../server/asistente/seguir-con-sesion/)) y comprueba la sesión ([comprobar-sesion](../../../../server/asistente/comprobar-sesion/)).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`), en el e2e.

## Estilos

`sin-sesion.css`.

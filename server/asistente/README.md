# asistente (bridge)

La mitad del bridge del dominio asistente: los chats con Copilot y lo que necesitan. Se migra feature a feature desde las carpetas sueltas de `server/` (`chats/`, `launchers/`, `providers/` y `workspace/`); de momento, los adjuntos de los chats.

| Feature | Ruta |
|---|---|
| [subir-adjunto](subir-adjunto/) | `POST /api/upload` |
| [ver-adjunto](ver-adjunto/) | `GET /api/uploads/:nombre` |

`server/index.js` reparte `/api/upload` y `/api/uploads` por método a la de cada feature, que crea con la carpeta de adjuntos del workspace; lo que no es de ninguna da 404. Al arrancar el bridge, la composición vacía esa carpeta.

## Compartido

Aún no tiene: lo que usa con otros dominios es del compartido global del bridge, en `server/shared/` y, para las pruebas, en [server/shared/pruebas](../shared/pruebas/).

## Quién puede qué

Subir pide sesión. Ver un adjunto no, porque una imagen en la página no lleva cabeceras: solo responde a esta máquina y hay que saber su nombre ([sesion-exigida](../acceso/sesion-exigida/)).

## Datos

Es dueño de los adjuntos de los chats: ficheros en el workspace de este equipo (`uploads/`), que solo puede leer quien lo usa y que duran hasta el siguiente arranque del bridge, que vacía la carpeta. No van a ninguna base.

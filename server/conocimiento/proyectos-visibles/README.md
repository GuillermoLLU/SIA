# proyectos-visibles (bridge)

Los proyectos de una base que ve quien la abre: los que conceden sus tokens, una vez cada uno. Sin base, sin tokens, sin el esquema al día o si la base no deja leerlos, ninguno. La base aplica la misma regla por su cuenta: aquí solo se lee lo que ella deja ver.

## Cómo se invoca

`crearProyectosVisibles({ abrirBase, necesitaEsquema })` → `(base)`, desde `server/index.js`, con [abrir-base](../abrir-base/) y [esquema-de-la-base](../esquema-de-la-base/). Lo usan [saludar](../../asistente/saludar/) y [lanzar-chat](../../asistente/lanzar-chat/), el router en el contexto de los enlaces (`projects`) y [listar-proyectos-visibles](../listar-proyectos-visibles/), por la composición.

## De qué depende

- La base de conocimiento (tabla `access_grants` con sus `projects`), por el cliente que le da la composición.
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseDeTablasFalsa`).

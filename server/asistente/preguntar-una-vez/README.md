# preguntar-una-vez (bridge)

Hace una sola pregunta a Copilot y da lo que contesta, fuera de los chats. Lanza su CLI en el modo de una sola respuesta (`-s`), sin herramientas (`--available-tools` vacío), sin los servidores MCP de serie, sin instrucciones del proyecto y sin actualizarse, y le pasa la pregunta por la entrada: el texto no va en la línea de órdenes, así que nada de lo que lleve se interpreta como orden.

Da la respuesta sin espacios alrededor, hasta 20.000 caracteres. Si Copilot no se puede lanzar, acaba con error, no deja escribirle o no contesta en un minuto (entonces se cierra), falla con «Copilot no ha respondido.». Usa la sesión de Copilot de quien usa SIA: sin sesión, falla igual.

## Cómo se invoca

`crearPreguntarUnaVez(lanzar)` → `(texto)`, desde `server/index.js`, con cómo se lanza Copilot (el mismo que la cuenta). La usa [sugerir-categoria](../../incidencias/sugerir-categoria/), del dominio incidencias, por la composición.

## De qué depende

- El CLI de Copilot, por lo que le da la composición.
- Compartido de asistente, solo en las pruebas: el Copilot falso (`compartido/pruebas/ayudantes.js`, `lanzadorFalso`).

## Datos

No guarda nada. La pregunta y la respuesta salen hacia Copilot (GitHub) con la cuenta de quien usa SIA, como los chats.

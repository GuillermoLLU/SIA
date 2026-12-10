# candado-echado (bridge)

Mientras el candado está echado, la API no deja ver nada: `server/router.js` la aplica a toda ruta que no sea el ping, las de sesión (`/api/auth`) ni las del propio candado (`/api/lock`), antes de la sesión y la vista que exige cada ruta.

| Resultado | Cuándo |
|---|---|
| 423 `{ error: 'pantalla bloqueada', locked: true }` | El candado está echado |
| Sigue | El candado está quitado |

Con `locked: true`, la web abre la puerta del candado ([desbloquear](../../../web/src/acceso/desbloquear/)). Los chats tampoco aceptan sockets nuevos con el candado echado, pero eso lo decide [atender-conexion](../../asistente/atender-conexion/).

## Cómo se invoca

`candadoEchado(lock)` → `{ status, body }` o `null`, desde `server/router.js`, con el estado del candado que le pasa la composición (`lock.locked()`). Con respuesta, el router la manda tal cual.

## De qué depende

- El estado del candado, que llega por la composición.
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

## Pruebas

- `pruebas/candado-echado.test.js`: con el candado echado y quitado.
- `pruebas/candado-echado.e2e.js`: por la API real, con el arnés de e2e del bridge del compartido global. Echa el candado con un PIN, comprueba el 423 y que el ping y el candado siguen respondiendo, y que al quitarlo todo vuelve.

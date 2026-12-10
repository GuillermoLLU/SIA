# orden-de-copilot (bridge)

Qué se lanza para ejecutar el CLI de Copilot con unos argumentos: `{ cmd, args }`. Es lo encontrado o, si no está, la orden pelada, que al lanzarla falla porque no existe. En Windows, un `.cmd` o un `.bat` va por el intérprete de órdenes (`cmd.exe /c`), porque Windows no los ejecuta por sí solos.

## Cómo se invoca

`crearOrdenDeCopilot({ encontrar, isWin, comspec })` → `(argumentos)`, desde `server/index.js`, con [encontrar-copilot](../encontrar-copilot/) y el intérprete del equipo (`COMSPEC`; si no está puesto, `cmd.exe`). La usan [arrancar-chat](../arrancar-chat/) y quien lanza Copilot para la cuenta, por la composición.

## De qué depende

De nada más.

El nombre de la orden (`constantes.js`) está también en [encontrar-copilot](../encontrar-copilot/): solo lo usan las dos.

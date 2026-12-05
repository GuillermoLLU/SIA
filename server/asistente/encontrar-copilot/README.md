# encontrar-copilot (bridge)

Dónde está el CLI de Copilot: el primer `copilot` de las carpetas del `PATH` que es un fichero, o `null`. Se busca cada vez, así que se encuentra aunque se instale con SIA abierto.

En Windows, en cada carpeta se prueban antes las extensiones de `PATHEXT` (si no está puesto, `.COM`, `.EXE`, `.BAT` y `.CMD`): el `copilot` de npm es un `.cmd` y el que hay a su lado sin extensión no se puede lanzar.

## Cómo se invoca

`crearEncontrarCopilot({ isWin, env })` → `()`, desde `server/index.js`, con el entorno del bridge. La usan [orden-de-copilot](../orden-de-copilot/), [lanzar-chat](../lanzar-chat/), que sin él dice que no está instalado, y [saludar](../saludar/), por la composición.

## De qué depende

- El disco.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-carpetas.js` (`carpetaTemporal`).

El nombre de la orden (`constantes.js`) está también en [orden-de-copilot](../orden-de-copilot/): solo lo usan las dos.

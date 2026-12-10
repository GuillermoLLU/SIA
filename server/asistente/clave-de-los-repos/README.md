# clave-de-los-repos (bridge)

El entorno y los argumentos con los que se lanza Copilot para un chat, sin que tome por su cuenta la clave de GitHub de los repos: `{ env, args }`.

Copilot toma como su cuenta cualquier `COPILOT_GITHUB_TOKEN`, `GH_TOKEN` o `GITHUB_TOKEN` de su entorno, por delante de su sesión: su proceso nunca los ve. La clave del chat (`GH_TOKEN`) le llega como `SIA_GH_TOKEN`, que Copilot no mira, y solo la vuelve a poner el shell de los comandos que ejecuta: bash lee antes de cada uno el guion de `BASH_ENV` (`--bash-env on`), que es fijo, no lleva la clave y sigue con el `BASH_ENV` que tuviera la persona.

Sin clave no hay nada que poner. En Windows su shell es PowerShell y no hay nada equivalente: los comandos van sin la clave. Si el guion no se puede escribir, se avisa en el registro y los comandos van sin la clave.

## Cómo se invoca

`crearClaveDeLosRepos({ carpeta, isWin })` → `(entorno)`, desde `server/index.js`, con el workspace, donde escribe el guion (`.repo-env.sh`) al crearla, menos en Windows. La usa [lanzar-chat](../lanzar-chat/), por la composición.

## De qué depende

- El disco.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-carpetas.js` (`carpetaTemporal`).

Las pruebas del guion lo ejecutan con el `bash` de este equipo, sin la entrada estándar: con una que parezca una conexión, bash leería además el `.bashrc` de quien las lanza.

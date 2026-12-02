# comprobar-sesion (bridge)

Quien ha iniciado la sesión de Copilot fuera de SIA lo dice en la tarjeta de un chat (`auth-check`): se mira la cuenta y, si la hay, el chat sigue; si no, se dice que sigue sin ella.

## Cómo se invoca

`crearComprobarSesion({ verCuenta, seguir })` → `async (chat)`, desde `server/index.js`, con [cuenta-de-copilot](../cuenta-de-copilot/) y [seguir-con-sesion](../seguir-con-sesion/), que se la da a [atender-conexion](../atender-conexion/).

## De qué depende

- Compartido de asistente: `compartido/contar.js` (`contar`); y, solo en las pruebas, `compartido/pruebas/ayudantes-chat.js` (`chatFalso`) y `compartido/pruebas/ayudantes-e2e-chat.js` (`abrirChat`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

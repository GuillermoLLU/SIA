# cuenta-de-copilot (web)

Configuración → Proveedores IA: la cuenta con la que corre Copilot en los chats. Es aparte de la clave de GitHub de Conexiones, que es para los repositorios. Al entrar en la sección pide la cuenta y enseña si hay sesión, con qué usuario y por qué vía, y lo gastado del cupo, señalado desde el 90 %; si no se puede comprobar, dice el motivo.

«Iniciar sesión» (o «Cambiar de cuenta») pide el código, una sola vez aunque se pulse varias, y enseña los pasos: copiarlo, pegarlo en GitHub y volver. Mira cada 2 segundos si ya está; al autorizar lo avisa, y si acaba mal dice por qué. «Cancelar» lo deja. Si falla, dice el motivo y se puede volver a pulsar; una comprobación de la cuenta que acabe después no lo tapa. Si se vuelve a la sección, también tras recargar la página, con la entrada a medias, sigue por donde iba: pidiendo el código o con los pasos.

«Cerrar sesión» pide confirmarlo y cierra una sola vez aunque se pulse varias; si Copilot no deja, dice por qué.

## Cómo se invoca

`montarCuentaDeCopilot({ api, settings, toast, dialogs })`, desde `web/src/main.js`, sobre la sección Proveedores IA de Configuración de `index.html` (`#provider-copilot` y sus `#copilot-*`). Sus estilos van en `cuenta-de-copilot.css`.

## De qué depende

- El bridge, por el cliente que le pasa la app: `GET /api/providers/copilot` ([ver-cuenta-de-copilot](../../../../server/asistente/ver-cuenta-de-copilot/)), `POST` y `GET /api/providers/copilot/login` ([entrar-en-copilot](../../../../server/asistente/entrar-en-copilot/) y [ver-entrada-en-copilot](../../../../server/asistente/ver-entrada-en-copilot/)), `POST …/cancel` ([cancelar-entrada-en-copilot](../../../../server/asistente/cancelar-entrada-en-copilot/)) y `POST …/logout` ([salir-de-copilot](../../../../server/asistente/salir-de-copilot/)).
- Del navegador: el portapapeles.
- Compartido global: `ui/sin-repetir.js` (`sinRepetir`); y, solo en las pruebas, `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias; el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`) y `ui/pruebas/constantes.js` (`E2E`) en el e2e; y `ui/pruebas/ayudantes-marcas.js` (`conMarca`) en las dos.

El e2e pone un Copilot falso al principio del `PATH` (`pruebas/copilot-falso.js`), que guarda su sesión en el HOME de la prueba.

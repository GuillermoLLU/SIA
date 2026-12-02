# entrar-en-copilot (bridge)

`POST /api/providers/copilot/login`: arranca la entrada en Copilot por código de dispositivo, o sigue con la que haya en marcha, y da cómo va: `{ running, ok, error, url, code }`, siempre con 200. Sin sesión de SIA, 401 (router). Si se cierra SIA con la entrada a medias, se cancela (la composición).

## Cómo se invoca

`rutaEntrarEnCopilot(entrada)(req, res)`, desde `server/index.js`, que la crea con la entrada en Copilot (`compartido/entrada.js`) y le pasa esa ruta.

## De qué depende

- Compartido de asistente: la entrada en Copilot, que le pasa la composición; y, solo en las pruebas, `compartido/pruebas/ayudantes-e2e.js` (`abrirConCopilot`) y `compartido/pruebas/constantes.js`.
- Compartido global: `shared/http.js` (`json`) y, solo en las pruebas, `shared/pruebas/constantes.js` (`E2E`).

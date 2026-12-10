# ver-cuenta-de-copilot (bridge)

`GET /api/providers/copilot`: la cuenta de Copilot y lo gastado, como la da [cuenta-de-copilot](../cuenta-de-copilot/), siempre con 200. Sin sesión de SIA, 401 (router).

## Cómo se invoca

`rutaVerCuentaDeCopilot(cuenta)(req, res)`, desde `server/index.js`, que la crea con cuenta-de-copilot y le pasa esa ruta.

## De qué depende

- Compartido global: `shared/http.js` (`json`).
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirConCopilot`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`).

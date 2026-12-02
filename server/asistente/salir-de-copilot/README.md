# salir-de-copilot (bridge)

`POST /api/providers/copilot/logout`: cierra la sesión de Copilot por el servidor ACP de su CLI (`copilot --acp --stdio`, un JSON por línea): lo saluda (`initialize`) y le pide `logout`. Cada respuesta se espera 20 segundos como mucho. Responde siempre 200, con `{ ok: true }` o `{ ok: false, error }`, y cierra el CLI. Si se pide mientras ya se está saliendo, espera a esa. Sin sesión de SIA, 401 (router).

## Cómo se invoca

`rutaSalirDeCopilot(lanzar)(req, res)`, desde `server/index.js`, que la crea con cómo se lanza Copilot y le pasa esa ruta.

## De qué depende

- El CLI de Copilot, por lo que le da la composición.
- Compartido de asistente: el motivo de un fallo (`compartido/motivo.js`) y el aviso de que Copilot se ha cerrado (`compartido/constantes.js`); y, solo en las pruebas, `compartido/pruebas/ayudantes.js` y `compartido/pruebas/ayudantes-e2e.js`.
- Compartido global: `shared/http.js` (`json`) y, solo en las pruebas, `shared/pruebas/ayudantes.js` (`servirConSesion` y `pedir`) y `shared/pruebas/constantes.js` (`E2E`).

Cómo se le pide y se espera su respuesta (`peticiones.js` y `ayudantes.js`) es parecido a lo de [cuenta-de-copilot](../cuenta-de-copilot/), con otro formato de mensajes: solo lo usan las dos, así que cada una lleva lo suyo.

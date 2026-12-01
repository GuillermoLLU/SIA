# cerrar-sesion

«Cerrar sesión», en el pie de Configuración. Avisa al bridge para que cierre la sesión, la olvida en este navegador aunque el bridge no responda y recarga la página, que vuelve a la S. Pulsar varias veces seguidas la cierra una sola vez.

## Cómo se invoca

`montarCerrarSesion({ apiBase, boton })`, desde `web/src/main.js`. `boton` es `#logout-btn` de `index.html`.

## De qué depende

- Bridge: `POST /api/auth/logout` ([server/acceso/cerrar-sesion](../../../../server/acceso/cerrar-sesion/)).
- Compartido de acceso: `sesion-guardada.js` y `sin-repetir.js`.
- Compartido global: `ui/api.js` (`createApi`).

# cerrar-sesion

«Cerrar sesión», en el pie de Configuración. Avisa al bridge para que cierre la sesión, la olvida en este navegador aunque el bridge no responda y recarga la página, que vuelve a la S. Pulsar varias veces seguidas la cierra una sola vez.

## Cómo se invoca

`montarCerrarSesion({ apiBase, boton })`, desde `web/src/main.js`. `boton` es `#logout-btn` de `index.html`.

## De qué depende

- Bridge: `POST /api/auth/logout` ([server/acceso/cerrar-sesion](../../../../server/acceso/cerrar-sesion/)).
- Compartido de acceso: `sesion-guardada.js`.
- Compartido global: `ui/sin-repetir.js` (`sinRepetir`).
- Compartido global: `ui/api.js` (`createApi`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

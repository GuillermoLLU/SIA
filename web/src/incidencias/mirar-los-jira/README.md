# mirar-los-jira (web)

«Refrescar», en la cabecera de la tarjeta Seguimiento de la mesa: mira en el acto los Jira de los escalados del equipo, sin esperar a la media hora, vuelve a leer la mesa y avisa «Mesa y Jira al día».

Mientras tanto, el botón se apaga y su icono gira, así que mira una sola vez aunque se pulse varias. Si el bridge no deja mirarlos o la mesa no se puede volver a leer, avisa en rojo con su motivo. En los dos casos, al acabar, vuelve a encender el botón.

## Cómo se invoca

`crearMirada(raiz, { api, avisar, avisarDelFallo, alMirar })` devuelve `{ boton, soltar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearMirada`, con el cliente del bridge; la mesa le pasa su raíz, su aviso y el de los fallos, y cómo volver a leerse (`alMirar`). La mesa da el botón (`boton`) a [seguir-escalados](../seguir-escalados/), que lo pinta en la cabecera de la tarjeta Seguimiento; la feature escucha en la raíz de la mesa el clic en él, y `soltar()`, al salir de Issues, deja de escuchar.

## De qué depende

- El bridge: `POST /api/issues/escalations/check` ([mirar-los-jira](../../../../server/incidencias/mirar-los-jira/)), por el cliente que le pasa la app.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue pendiente en el workspace del bridge.

El icono de recargar (`constantes-iconos.js`) es una copia del de `web/src/issues/parts.js`, que usa el Backlog; [cargar-foto](../cargar-foto/) lleva otra.

No tiene lógica pura (solo el botón, la llamada al bridge y el cableado), así que no lleva mutantes.

Las pruebas encuentran el botón por su `data-refresh` y el aviso de la app por su marca `data-marca` (`aviso`). El e2e no mira textos.

## Estilos

`mirar-los-jira.css`: el botón (encima, apagado y con el icono girando mientras mira), en la cabecera de una tarjeta de la mesa. Ya no están en `web/src/issues/issues.css`.

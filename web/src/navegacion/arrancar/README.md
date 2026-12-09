# arrancar

El arranque de la web, por fases, con clases en `<body>`: `booting` desde que carga; `asking` cuando aparece el campo de la portada del Chat; `ready` cuando entran las barras (la de arriba baja y el dock sube) y se quita `booting`. Con la portada, el campo a los 750 ms y las barras a los 1500; con un chat que vuelve, o sin portada, las barras al momento. Abriendo en la mesa, las barras entran ya y, mientras dura `nav-first` (450 ms), la cascada de la mesa espera. Si el ratón va a la franja de abajo, donde está el dock, entra todo a la vez y deja de escucharse.

## Cómo se invoca

`arrancar()`, desde `web/src/main.js`, al cargar. Devuelve `{ revelar(primero), revelarLaMesa() }`: la composición llama a `revelar` cuando el Chat pinta lo primero (`'hero'`, la portada) y a `revelarLaMesa` si la app se abre en otra vista.

## De qué depende

- Nada de otros dominios ni del compartido. Sus clases las pintan las hojas de [barra-de-arriba](../barra-de-arriba/), [dock](../dock/), la portada del Chat (`asistente/portada`) y la mesa (`incidencias/ver-la-mesa`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: la franja del dock y los pasos con y sin portada), con mutantes (`mutantes.js`), y las fases con el DOM simulado y el reloj de `node:test` (`arrancar.test.js`). El e2e abre SIA en la mesa y comprueba que las barras entran sin esperar a la portada.

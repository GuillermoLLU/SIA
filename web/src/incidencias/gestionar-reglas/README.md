# gestionar-reglas (web)

Configuración → Priorización, para quien tiene la vista Backlog: las reglas de priorización con las que se ordena la cola. A la izquierda, la lista: la básica de serie, las tres de reparto de serie (Incidencias entrantes, Backlog sin prioridad y Backlog básico, marcadas «de reparto · de serie») y las del equipo, cada una con cuántos criterios lleva. Una de reparto se enseña sin editarla: qué incidencias entran y su orden numerado (`REPARTOS`, en `constantes.js`), sin nombre que cambiar, criterios que mover, guardar ni borrar. A la derecha, la elegida: su nombre, para cambiarlo, y dos columnas, su orden numerado y los criterios que quedan disponibles. Al entrar sale la primera de la lista y, si no hay ninguna, una nueva.

Un criterio pasa de una columna a la otra al pulsarlo o con Enter o espacio; con doble clic se mueve solo ese. También se arrastra: a la regla, al puesto donde se suelta, que marca una línea; dentro de ella, a otro puesto; y a los disponibles, para sacarlo. Si la base aún no tiene la básica de serie, se enseña la del código, con su nombre y su orden, sin editarla.

Se guarda de una vez. «Crear regla» o «Guardar cambios» mandan el nombre tal como se escribió y los criterios en su orden, una sola vez aunque se pulse varias, y mientras tanto dicen «Guardando…». En una guardada, guardar y descartar se encienden con algún cambio; en una nueva, «Crear regla» está siempre encendido y descartar, en cuanto lleva nombre o algún criterio. El nombre no se corta al escribir: si el bridge rechaza la regla (sin nombre, de más de 60 caracteres o sin criterios), su motivo sale abajo y se queda lo escrito. Al guardar avisa, pone al día el Backlog y deja la regla elegida. Descartar vuelve a lo guardado.

Cambiar de regla, o pasar a una nueva, con cambios sin guardar pregunta antes. Borrar, que no sale en la de serie, pide confirmarlo con su nombre, una sola vez aunque se pulse varias; borrada, avisa, pone al día el Backlog y elige la primera. Al volver a entrar en la sección recarga las reglas y sigue en la elegida si aún está, con sus cambios sin guardar; si no se pueden cargar, dice el motivo.

## Cómo se invoca

`montarGestionDeReglas(host, { api, dialogos, avisar, alCambiar })`, desde `web/src/main.js`, sobre el hueco de la sección en `index.html` (`#settings-rules`), solo para quien tiene la vista Backlog. `api` es el cliente del bridge, `dialogos` los de la app, `avisar` su aviso y `alCambiar()` lo que pasa cuando las reglas cambian: la composición recarga el Backlog. Devuelve `{ mostrar }`, que la app llama al entrar en Priorización.

## De qué depende

- El bridge: `GET /api/backlog/rules` ([listar-reglas-de-priorizacion](../../../../server/incidencias/listar-reglas-de-priorizacion/)), `POST /api/backlog/rules` ([crear-regla](../../../../server/incidencias/crear-regla/)) y `PUT` y `DELETE /api/backlog/rules/:id` ([editar-regla](../../../../server/incidencias/editar-regla/) y [borrar-regla](../../../../server/incidencias/borrar-regla/)), por el cliente que le pasa la app.
- Compartido global: `ui/html.js` (`esc`) y `ui/sin-repetir.js` (`sinRepetir`); y, solo en las pruebas, `ui/api.js` (`createApi`) y `ui/dialog.js` (`createDialogs`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) en las unitarias y en el e2e; `ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red), `ayudantes-dialogo.js` y `constantes-dialogo.js` (el hueco de los diálogos) en las unitarias; y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js`, que guarda y borra las reglas y siembra las que le pase la prueba en `SIA_E2E_REGLAS`, y sus constantes) en el e2e.

En las unitarias, el DOM simulado no mide: `pruebas/ayudantes.js` da a cada criterio de la regla su caja para saber en qué puesto cae lo que se suelta. El e2e arrastra con el navegador de verdad.

## Estilos

`gestionar-reglas.css`: la sección (`.pr-pane`), la lista, el editor con sus dos columnas y sus criterios, la línea al arrastrar y el pie con guardar y borrar.

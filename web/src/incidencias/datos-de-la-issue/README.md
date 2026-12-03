# datos-de-la-issue (web)

La tarjeta «Datos de la issue» de la pantalla de trabajo, en la columna de la derecha, encima del chat o de las acciones de una pendiente.

- **Desplegada** (como se abre): el título y la rejilla con su estado (desde cuándo o, si está pendiente, a quién espera), la criticidad (y si está priorizada por negocio), el origen (SGA o SISU), el centro, el enlace a Remedy con su número, cuándo se creó y cuánto hace, quién la cogió en SIA y cuándo, cuánto lleva abierta y su último movimiento.
- **Plegada:** una línea con la criticidad, el origen, el centro y el número de Remedy, con el color de la criticidad alta o crítica y el del origen.

Pulsar su cabecera la pliega o la despliega. Al arrancar el chat de la issue se pliega sola, para dejarle sitio.

## Cómo se invoca

`crearDatos(raiz)` devuelve `{ tarjetaHtml(issue, ahora), plegar(), soltar() }`. La composición (`web/src/main.js`) se la da tal cual a la mesa (`web/src/issues/issues-view.js`, aún sin migrar), porque no usa el bridge; la mesa le pasa su raíz.

- `tarjetaHtml(issue, ahora)`: la tarjeta de la issue que se abre, que la pantalla de trabajo (`web/src/issues/work-screen.js`) pinta en su columna de la derecha.
- `plegar()`: la pliega; la mesa la llama cuando el chat de la issue avisa de que ha arrancado (`chat-open`). Sin la tarjeta en pantalla (si ya se volvió a la mesa), no hace nada.
- `soltar()`: al salir de Issues, deja de escuchar la mesa.

La feature escucha en la raíz de la mesa el clic en su cabecera. Recogerla entera al ampliar el chat, moverla al abrir la issue y el hueco de la columna cuando está plegada son de la pantalla de trabajo, que sigue en la mesa.

## De qué depende

- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue tuya en el workspace del bridge.

Los nombres de los estados, de las criticidades y de los motivos (`constantes.js`) y las fechas, el «hace…» y el estado (`ayudantes-reglas.js`) son copia de `web/src/issues/format.js`, que la mesa y el Backlog siguen usando.

La lógica pura (`ayudantes-reglas.js`: las fechas, cuánto hace y el estado de la issue) lleva unitarias y mutantes; no lleva el de quitar el paso de «AAAA-MM-DD HH:MM» a «AAAA-MM-DDTHH:MM», porque V8 lee las dos igual y ninguna prueba puede cazarlo.

Las pruebas encuentran la cabecera por su `data-keys-toggle` y si está desplegada por su `aria-expanded`. El e2e no mira textos.

## Estilos

`datos-de-la-issue.css`: la tarjeta plegada y desplegada, su cabecera con el título o el resumen y la flecha, la rejilla con cada dato y sus colores, y sin animaciones si se piden menos. Ya no están en `web/src/issues/issues.css`. La tarjeta (`.iss-card`), la letra fija del centro (`.iss-code`) y la entrada del resumen (`iss-show`) son copia de `issues.css` y van en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, mandan los suyos y una copia no la pisa.

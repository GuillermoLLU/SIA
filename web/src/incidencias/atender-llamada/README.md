# atender-llamada (web)

«Llamada de un centro»: cuando llama un centro, buscar su incidencia por el número, sea de quien sea, ver su detalle y dejar nota de lo que se habló. Es una tarjeta en la columna derecha de la mesa, bajo «Hoy», con un buscador. Solo deja registro: no resuelve, no coge ni mueve la issue.

## Buscar

Busca mientras se escribe, cuando se deja de escribir (180 ms), con al menos cuatro cifras: solo cuentan las cifras, así que vale «INC…», el número entero o un trozo. Con algo escrito y menos de cuatro cifras, la lista dice que hacen falta cuatro; vacío, se esconde. Lo encontrado sale debajo: cada issue con su número, las cifras buscadas resaltadas por el final (lo que se dicta suele ser el final), su título, su centro, su estado y quién la lleva en SIA; si no hay ninguna, lo dice. Si una búsqueda llega después de haber escrito otra cosa, no se pinta. Si el bridge no puede buscar, avisa con su motivo.

Las flechas mueven la elegida (dando la vuelta) e Intro la abre; Escape vacía el buscador y esconde la lista; pulsar fuera del buscador la esconde y pulsar en él la vuelve a enseñar.

## La ventana

Al elegir una, se abre una ventana ancha: a la izquierda, su detalle (título, criticidad, origen, centro, estado, quién la lleva, cuándo se creó y lo que dice el centro), con su número enlazado a Remedy si el enlace de la foto es una dirección web (http o https; si no, el número sin enlace); a la derecha, sus últimas seis notas de Seguimiento (las de Remedy y las del equipo, sin los movimientos), plegadas como en Seguimiento, y debajo el teléfono y lo que se habló, con el foco en el teléfono. Una nota se despliega y se pliega al pulsarla, una sola vez con un doble clic, o con Intro o con espacio; la de una frase que cabe en su línea no se despliega. Pulsar dos veces seguidas una issue la pide y la abre una sola vez; si ya no está en la foto, avisa con el motivo del bridge.

«Guardar llamada» está siempre encendido: sin teléfono, sin lo que se habló (sin contar los espacios) o con un teléfono que no vale, dice lo primero que falta y no guarda; escribir quita el aviso. Un teléfono vale con al menos cinco cifras (los espacios, puntos, guiones y paréntesis no cuentan), con prefijo, espacios, paréntesis, guiones o una extensión. La llamada queda como nota interna con la etiqueta de llamada atendida de Remedy (CALLOK) y el teléfono delante, que es como la pinta Seguimiento. Mientras guarda, el botón se apaga, así que se guarda una sola vez aunque se pulse varias. Si el bridge la guarda, la ventana se cierra, el buscador se vacía y avisa de que aún no llega a Remedy; si no, dice su motivo (por ejemplo, una nota de más de 4.000 caracteres) y vuelve a encender el botón. Si la ventana se cierra mientras guarda (Escape, Cancelar o pulsar fuera), se termina igual y, si el bridge no la guarda, el motivo sale en el aviso; si para entonces hay otra ventana abierta, no la cierra.

Cancelar, Escape o pulsar el fondo cierran la ventana sin guardar; empezar a pulsar dentro (al seleccionar texto) y soltar en el fondo, no.

## Cómo se invoca

`crearAtenderLlamada(raiz, { api, avisar })` devuelve `{ tarjeta, ocupada() }`. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge, y le pasa la raíz de la mesa y su aviso, da `tarjeta` (el HTML de la tarjeta) y `ocupada()` (con algo escrito en el buscador, con el foco en él o con la ventana abierta) al panel de la mesa ([ver-la-mesa](../ver-la-mesa/)), que la pinta en su columna y no se pone al día solo mientras está ocupada. La feature escucha en la raíz de la mesa lo que se escribe, se pulsa y se teclea en su tarjeta; la ventana va en el `body`, fuera de la mesa, con sus propios colores, y la atiende ella.

## De qué depende

- El bridge: `GET /api/issues/search?q=` ([buscar-issue](../../../../server/incidencias/buscar-issue/)), `GET /api/issues/:id` ([ver-issue](../../../../server/incidencias/ver-issue/)) y `POST /api/issues/:id/notes` ([anotar-issue](../../../../server/incidencias/anotar-issue/)), por el cliente que le pasa la app.
- Del navegador: `FormData` y la medida de las notas en pantalla (`clientWidth` y `scrollWidth`).
- Compartido de incidencias ([compartido](../compartido/)): quién ve una nota y sus iconos, la flecha de desplegar, las etiquetas del método, el teléfono delante de una nota de llamada, qué etiquetas son de llamada, los nombres de los estados y de las criticidades, las fechas (`ayudantes-fechas.js`: el día y la hora de una fecha de Remedy, cuánto hace y cuándo frente a hoy), la ruta de la issue y la nota en el bridge (`ayudantes-bridge.js`), el aviso de lo que falta y los campos de la ventana (`ayudantes-ventana.js`), los estilos de la tarjeta (`tarjeta.css`), de la letra fija de un código (`codigo.css`), de los subtítulos (`subtitulo.css`), de la caja de un texto largo (`caja-de-texto.css`) y de la entrada de un menú (`menu.css`), y el fondo y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc` y `svg`), `ui/initials.js` (las iniciales del avatar de una nota), `ui/dialog.js` (`onEscape`) y `ui/dom.js` (`pressStartedIn`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge, y `ayudantes-marcas.js`.

Las notas de la ventana (cómo se juntan las de Remedy y las del equipo, las etiquetas solo de lectura, su primera frase, cómo se lee una llamada, sus iconos, cómo se pintan y se ajustan) son una copia recortada de las de [ver-seguimiento](../ver-seguimiento/), sin los movimientos ni la edición, y sus estilos con quién la ve en el borde de la caja también. Qué es un teléfono es una copia del de [registrar-llamada](../registrar-llamada/), que lo usa igual.

Las pruebas encuentran cada pieza por su marca `data-marca` (`llamada-de-un-centro`, `pocas-cifras`, `ninguna-incidencia`, `telefono-del-centro`, `lo-que-se-hablo`, `guardar-la-llamada`, `error-de-la-llamada-del-centro`, `primera-frase`) o por los `data-*` del buscador, de lo encontrado, de la ventana y de las notas; el aviso de la app, por la suya (`aviso`). El e2e no mira textos. La espera al escribir la adelantan las unitarias con el reloj simulado, y la medida de las notas la simulan, porque el DOM simulado no mide.

## Estilos

`atender-llamada.css`: la tarjeta con su buscador y lo encontrado; la ventana ancha con su detalle, sus notas y la llamada; y los colores de la ventana, que va fuera de la mesa. Vienen del compartido de incidencias: la tarjeta con su título y su cabecera (`.iss-card`, `.iss-card h3` y `.iss-card-h`), de `compartido/tarjeta.css`; la letra fija del código (`.iss-code`), de `compartido/codigo.css`; los subtítulos de las notas (`.iss-sub` y `.iss-low`), de `compartido/subtitulo.css`; la caja de lo que dice el centro (`.iss-notes`), de `compartido/caja-de-texto.css`; la entrada de lo encontrado (`nt-menu-in`), de `compartido/menu.css`; y el fondo de la ventana (`.iss-modal`) y las del formulario de la ventana (`.iss-act-form`, `.iss-field` y `.iss-act-err`), de `compartido/ventana.css`.

# ver-seguimiento (web)

La conversación de la pestaña Seguimiento de la pantalla de trabajo de una issue: las notas de trabajo de Remedy, las notas del equipo en SIA y sus movimientos (cogida, devuelta, traspasada, pasada a una mesa, asignada desde el Backlog), de lo más antiguo a lo más reciente. La pestaña dice cuántas notas hay, sin contar los movimientos.

- **Una nota:** el avatar con las iniciales de quien la escribió (un interrogante si no se sabe), su nombre, su etiqueta (las del método por su nombre, también las que deja solo SIA, como Recurrencia o Resolución; las de Remedy que no son del método, como las de llamada o Reapertura, también; una que no se conoce, tal cual) y su hora (HOY y la hora, o el día; con el año si es otro). Las de SIA dicen quién la ve (privada, interna o pública) y, si se editó, cuándo. En las tuyas de SIA de las últimas 24 horas sale «Editar», que atiende [editar-nota](../editar-nota/).
- **Una llamada:** una nota con la etiqueta de llamada de Remedy (CALLOK o CALLKO), con el teléfono en el sitio del avatar (tachado si no respondieron), la etiqueta tal cual y, en su caja, el número y lo que se habló; sin respuesta y sin más, «No responden.».
- **Un movimiento:** un hito con su icono y su frase; asignar, traspasar y pasar a una mesa van marcados. El motivo de un traspaso, en su caja, como una nota.

Todo empieza plegado: cada caja es una línea con la primera frase (con «…» si sigue) y quién la ve; una carta al centro («Hola,» en su línea, como las que redacta SIA) se resume por lo que dice, no por el saludo. Se despliega y se pliega al pulsarla (una sola vez con un doble clic), con Intro o con espacio, salvo si se está seleccionando texto; la de una frase que cabe en su línea no se despliega, y se vuelve a medir si la lista cambia de ancho. Si la foto no trae las notas de Remedy, lo avisa arriba; sin nada, dice que todavía no hay notas.

## Cómo se invoca

`crearSeguimiento(raiz, { api, yo })` devuelve `{ mostrar(issue, timeline), pestana(), ponerseAlDia(), alEnsenar(), entrada(clave), abrir(clave), repintar(), entradas() }`. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge, y le pasa la raíz de la mesa y quién soy (`yo`, para «Editar»).

- `mostrar(issue, timeline)`: la issue que se abre y su seguimiento, que le da [abrir-la-issue](../abrir-la-issue/) al abrirla; devuelve el panel, todo plegado, que la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta.
- `pestana()`: la pestaña, con cuántas notas hay, que abrir-la-issue pide justo después y la pantalla de trabajo pinta también.
- `ponerseAlDia()`: vuelve a pedir el seguimiento de la issue, repinta la conversación (lo nuevo, plegado), cuenta en la pestaña las notas que pinta y baja al final; la composición se lo da a las features que anotan, llaman, contactan, reclaman, traspasan a otro equipo o editan una nota, que lo llaman después. Sin issue abierta, no hace nada.
- `alEnsenar()`: al enseñar la pestaña, mide las notas y baja al final.
- `entrada(clave)`, `abrir(clave)` y `repintar()`: la nota, desplegarla y volver a pintar la conversación (sin tocar la pestaña), que la composición da a editar-nota.
- `entradas()`: la conversación, que la composición da a [abrir-las-acciones](../abrir-las-acciones/) (`entradasDeSeguimiento`) para que la Llamada ([registrar-llamada](../registrar-llamada/)) proponga el teléfono.

## De qué depende

- El bridge: `GET /api/issues/:id/timeline` ([ver-seguimiento](../../../../server/incidencias/ver-seguimiento/)), por el cliente que le pasa la app.
- Del navegador: la medida de las notas en pantalla (`clientWidth`, `scrollWidth` y `ResizeObserver`) y lo que hay seleccionado (`getSelection`).
- Compartido de incidencias ([compartido](../compartido/)): quién ve una nota y sus iconos, la flecha de desplegar, las etiquetas del método, el teléfono delante de una nota de llamada, qué etiquetas son de llamada, cuándo frente a hoy (`ayudantes-fechas.js`) y la ruta de la issue en el bridge (`ayudantes-bridge.js`); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Compartido global: `ui/html.js` (`esc` y `svg`) y `ui/initials.js` (las iniciales del avatar).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue y sus notas de Remedy en el workspace del bridge y le da una nota propia recién escrita con la opción `notas`.

Cómo se pinta una nota, una llamada, la primera frase, las etiquetas solo de lectura, los iconos de llamada y el ajuste de las notas cortas los usa también, con su copia, [atender-llamada](../atender-llamada/).

Las pruebas encuentran cada pieza por su marca `data-marca` (`primera-frase`, `faltan-las-de-remedy`, `sin-notas`) o por los `data-*` de la lista, de las notas, de sus cajas y de la pestaña. El e2e no mira textos. La medida de las notas y el `ResizeObserver` los simulan las unitarias, porque el DOM simulado no mide.

## Estilos

`ver-seguimiento.css`: la conversación con su scroll, cada entrada con su avatar o su icono y la línea que las une, la caja de cada nota (plegada, desplegada y la de una sola frase), quién la ve (en el borde de la caja: pública en negro, privada discontinua), la etiqueta, «Editar», los movimientos, las llamadas, el aviso de las notas de Remedy y el de vacía. El panel de la pestaña es de la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)).

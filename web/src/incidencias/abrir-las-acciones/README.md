# abrir-las-acciones (web)

Las ventanas de las acciones de una issue: abrir la de la acción que se elige, con la issue que toca, y cerrarla.

- **Desde la pantalla de trabajo:** al elegir una acción de la issue abierta, cierra la ventana que hubiera y abre la suya: Resolver, Escalar, Dividir, la Llamada, Contactar con el centro, Traspasar, Reclamar respuesta, Reasignar o, con las cajas + de Relaciones, buscar relaciones (sin familia), añadir hijas o añadir antecedentes (estos dos, el mismo asistente de añadir al grupo, abierto en su paso 2 o en el 3). Esos asistentes no son ventanas: se pintan dentro de la pestaña Relaciones, y cerrarlos (Cancelar, Escape u otra acción) vuelve a enseñar la familia. Abrir WAR-ROOM solo avisa de que aún no está disponible.
- **Desde Seguimiento:** «Traspasar» de una de Mías abre el traspaso de esa issue de tu mesa, y «Reasignar» de uno de Equipo, la reasignación de ese escalado.
- **Desde la tarjeta Hoy:** «Traspasar» abre el traspaso de varias issues con la mesa.
- **Desde los datos de la issue:** pulsar la criticidad abre el cambio de criticidad de la issue abierta.
- **Reasignar:** con el escalado del equipo, si lo es; si no, con la issue y quien la lleva (quien la cogió en SIA o, si no, en Remedy).
- **Cerrarla:** con Cancelar o pulsando fuera; no con el segundo clic de un doble clic ni al soltar fuera tras apretar dentro, como al seleccionar texto y pasarse. En Escalar, Escape cierra la lista de un selector abierta y, si no hay ninguna, la ventana.
- **Los selectores** de sus formularios: abrir su lista, elegir y cerrarla al pulsar en otro sitio.

## Cómo se invoca

`crearVentanas(raiz, { asistentes, laIssue, laMesa, entradasDeSeguimiento, avisar })` devuelve `{ elegir(clave), traspasar(id), reasignar(id), traspasarVarias(), cerrar() }`. La composición (`web/src/main.js`) la crea al montar la mesa con:

- `asistentes`: las ventanas de cada acción, que cierra todas antes de abrir una: [resolver-issue](../resolver-issue/), [escalar-issue](../escalar-issue/), [dividir-issue](../dividir-issue/), [registrar-llamada](../registrar-llamada/), [traspasar-issue](../traspasar-issue/), [reasignar-escalado](../reasignar-escalado/), [contactar-centro](../contactar-centro/), [reclamar-respuesta](../reclamar-respuesta/), [buscar-recurrencia](../buscar-recurrencia/), [anadir-al-grupo](../anadir-al-grupo/), [traspasar-varias](../traspasar-varias/) y [cambiar-criticidad](../cambiar-criticidad/).
- `laIssue()`: la issue abierta, el `abierta` de [abrir-la-issue](../abrir-la-issue/).
- `laMesa()`: la mesa que tiene el panel ([ver-la-mesa](../ver-la-mesa/)), con tus issues y los escalados del equipo.
- `entradasDeSeguimiento()`: las de la conversación ([ver-seguimiento](../ver-seguimiento/)), para que la Llamada proponga el teléfono.
- `avisar`: el aviso de la app.

Lo que devuelve lo usa la composición: `elegir(clave)` se lo da a [acciones-de-la-issue](../acciones-de-la-issue/) como `alElegir`, y `elegir('priority')` a [datos-de-la-issue](../datos-de-la-issue/) como `alCambiarCriticidad`; `traspasar(id)` y `reasignar(id)`, a [seguir-escalados](../seguir-escalados/) como `alTraspasar` y `alReasignar`; `traspasarVarias()`, a [traspasar-varias](../traspasar-varias/) como `alAbrir`; `cerrar()` al abrir una issue ([abrir-la-issue](../abrir-la-issue/)) y al volver con lo nuevo tras resolver o escalar, antes de que avisen.

## De qué depende

- Compartido global: `ui/picker.js` (los selectores).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una issue crítica tuya, una tuya pendiente de un tercero y una de otro en el workspace del bridge.

La lógica pura (`ayudantes-reglas.js`: el escalado que se reasigna y la issue de la mesa que se traspasa) lleva unitarias y mutantes; abrir cada ventana, cerrarla y los selectores, unitarias con el DOM simulado y el e2e.

Las pruebas encuentran las ventanas y lo de dentro por su marca `data-marca` (`ventana-del-contacto`, `mensaje-al-centro`, `ventana-del-traspaso`, `ventana-de-reasignar`, `pantalla-de-trabajo` y `aviso`), Cancelar por su `data-act-cancel`, las acciones por su `data-act` y «Otras acciones» por su `data-more`, y en Seguimiento, sus filas por su `data-id`, sus pestañas por su `data-follow` y sus botones por su `data-desk-transfer` y `data-esc-reassign`. El e2e no mira textos.

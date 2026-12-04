# coger-siguiente (web)

Coger la siguiente issue de tu cola desde la tarjeta Hoy de la mesa, con «Asignar siguiente issue». El botón está apagado si no queda cola o si ya llevas cinco en curso; en ese caso, debajo, en rojo, «No puedes tener más en curso».

Al pulsarlo se apaga, así que la pide una sola vez aunque se pulse varias. Si el bridge te da una, la mesa se pone al día y se abre su pantalla de trabajo; si ya no queda ninguna, la mesa se pone al día y avisa «No queda ninguna sin coger.»; si el bridge no te deja (por ejemplo, porque ya tienes cinco en curso), avisa en rojo con su motivo y vuelve a encender el botón.

## Cómo se invoca

`crearCogida(raiz, { api, avisar, avisarDelFallo, alCoger, abrirIssue })` devuelve `{ botonHtml({ quedan, puedeCoger }), soltar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearCogida`, con el cliente del bridge; la mesa le pasa su raíz, su aviso y el de los fallos, cómo ponerse al día (`alCoger`) y cómo abrir una issue (`abrirIssue`, el `abrir` de [abrir-la-issue](../abrir-la-issue/)). El panel de la mesa ([ver-la-mesa](../ver-la-mesa/)), al que se lo pasa la mesa, da a la tarjeta Hoy ([ver-mi-dia](../ver-mi-dia/)) el botón que le da `botonHtml`, con si queda cola (`quedan`) y si puedes coger más (`puedeCoger`), que saca de la mesa; la feature escucha en la raíz de la mesa el clic en él, y `soltar()`, al salir de Issues, deja de escuchar.

## De qué depende

- El bridge: `POST /api/issues/next` ([coger-siguiente](../../../../server/incidencias/coger-siguiente/)), que recalcula tu cola y se queda con la primera que nadie tenga, por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): el pie de una tarjeta (`pie-de-tarjeta.css`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue libre en el workspace del bridge.

No tiene lógica pura (solo el botón, la llamada al bridge y el cableado), así que no lleva mutantes.

Las pruebas encuentran el botón por su `data-take` y el aviso por su marca `data-marca` (`no-puedes-coger-mas`). El e2e no mira textos.

## Estilos

`coger-siguiente.css`: el botón (encendido, encima, con el foco y apagado) y el aviso de que no puedes coger más, con el estilo de pie de tarjeta (`.iss-foot`), que viene del compartido de incidencias (`compartido/pie-de-tarjeta.css`).

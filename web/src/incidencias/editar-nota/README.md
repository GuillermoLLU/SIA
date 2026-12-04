# editar-nota (web)

Editar una nota propia en la pestaña Seguimiento de la pantalla de trabajo de una issue. «Editar» sale, al pasar por encima, en las notas de SIA que escribiste en las últimas 24 horas; lo pinta la conversación de Seguimiento, que sabe de quién es cada nota y cuándo se escribió. Al pulsarlo, la nota se despliega y el editor ocupa el sitio de su caja (en una llamada sin nada que contar, que no tiene caja, va al final de la nota), con su texto y el foco al final. Pulsar «Editar» otra vez, o dos seguidas, con el editor abierto no pone otro: vuelve a él sin perder lo escrito.

Intro guarda (Mayúsculas e Intro salta de línea) y Guardar también; Escape o Cancelar lo cancelan y la nota vuelve a pintarse como estaba. Sin texto, o solo con espacios, dice debajo que falta y no guarda; escribir quita el aviso. Mientras guarda, Guardar se apaga y el editor no vuelve a guardar, así que el cambio va una sola vez aunque se pulse o se dé a Intro varias veces. Si el bridge lo guarda, Seguimiento se pone al día (el editor se va) y avisa «Nota editada.»; si no, avisa con su motivo (por ejemplo, que han pasado las 24 horas o más de 4.000 caracteres), conserva lo escrito y vuelve a encender Guardar.

## Cómo se invoca

`crearEdicion(raiz, { api, avisar, issueAbierta, notaDe, alAbrir, alCancelar, alEditar })` no devuelve nada. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge, y le pasa la raíz de la mesa, su aviso, la issue abierta (`issueAbierta`, el `abierta` de [abrir-la-issue](../abrir-la-issue/)), de la que usa su id y lo que necesita de la conversación de Seguimiento ([ver-seguimiento](../ver-seguimiento/)): la nota de una clave, con su id y su texto (`notaDe`), desplegarla (`alAbrir`), volver a pintarla al cancelar (`alCancelar`) y ponerse al día al guardar (`alEditar`). La feature escucha en la raíz de la mesa el clic en «Editar» y lo que se pulsa, se teclea, se escribe y se envía en el editor, que lleva consigo el id de la issue y el de la nota.

## De qué depende

- El bridge: `PUT /api/issues/:id/notes/:nota` ([editar-nota](../../../../server/incidencias/editar-nota/)), que comprueba que la nota es tuya y que está en plazo, por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`); y los colores de las vistas de incidencias (`vista.css`, que cargan [ver-la-mesa](../ver-la-mesa/) y [ver-backlog](../ver-backlog/) para las vistas en las que se pinta).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), y `ui/api.js` (`createApi`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge y le da una nota propia recién escrita con la opción `notas`, y `ayudantes-marcas.js`.

Las pruebas encuentran cada pieza por su marca `data-marca` (`nota-editada`, `guardar-la-edicion`, `error-de-la-edicion`) o por los `data-*` de las notas, de «Editar», del editor y de Cancelar; el aviso de la app, por la suya (`aviso`). El e2e no mira textos.

## Estilos

`editar-nota.css`: el editor (su texto, el aviso de lo que falta y el pie con Cancelar y Guardar) y su margen dentro de una nota. «Editar» lo pinta la conversación ([ver-seguimiento](../ver-seguimiento/)), con sus estilos.

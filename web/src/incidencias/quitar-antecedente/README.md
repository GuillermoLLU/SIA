# quitar-antecedente (web)

Quitar un antecedente del grupo desde la pestaña Relaciones de la pantalla de trabajo de una issue tuya. El icono de quitar enlace lo pinta [ver-relacionadas](../ver-relacionadas/) dentro del nodo de cada antecedente, y sale al pasar el ratón por encima. Esta feature lo atiende.

Al pulsarlo, el icono se apaga (así que no se pide ni se quita dos veces aunque se pulse varias) y pide confirmación: «¿Quitar el antecedente {antecedente}?», con lo que pasa (deja de ser antecedente del grupo y queda una nota [ACT] que lo corrige en la padre) y el botón Quitar. Si no se confirma, no quita nada y el icono vuelve a encenderse. Si el bridge lo quita, la familia de esa issue se vuelve a pintar con lo que devuelve (o, sin hijas ni antecedentes, la caja + para buscar relaciones), Seguimiento se pone al día con la nota [ACT] y avisa «Antecedente quitado.»; si no, avisa en rojo con su motivo y vuelve a encender el icono. Un antecedente quitado se vuelve a añadir con la caja + de los antecedentes.

## Cómo se invoca

`crearQuitarAntecedente(raiz, { api, dialogos, avisar, avisarDelFallo, alQuitar })` no devuelve nada. La composición (`web/src/main.js`) la crea al montar la mesa con el cliente del bridge, los diálogos de la app (`ui/dialog.js`, para la confirmación), el aviso de la app, su aviso en rojo y, en `alQuitar(id, familia)`, el `repintar` de [ver-relacionadas](../ver-relacionadas/) y poner al día Seguimiento ([ver-seguimiento](../ver-seguimiento/)). La feature escucha en la raíz de la mesa el clic en el icono de quitar enlace de un antecedente, que lleva consigo el id de su issue y el del antecedente.

## De qué depende

- El bridge: quitar el antecedente (`DELETE /api/issues/:id/backgrounds`, [quitar-antecedente](../../../../server/incidencias/quitar-antecedente/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes, y `ayudantes-marcas.js`), con la foto de una issue tuya sola con un antecedente (`SIA_E2E_ANTECEDENTES`) y la tuya cogida (`cogidas`).

La lógica pura (`ayudantes-reglas.js`: la pregunta de la confirmación) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; quitar, confirmar, no repetir y el fallo, unitarias con el DOM simulado y los diálogos falsos, y el e2e quita de verdad con el icono y doble clic, tras confirmar.

Las pruebas encuentran el icono por `data-quitar-antecedente` y su `data-background`, el botón de confirmar del diálogo por su marca (`aceptar`), la rama de antecedentes por la suya (`antecedentes`), la caja + por la suya (`buscar-relaciones`) y el aviso de la app por la suya (`aviso`). El e2e no mira textos.

## Estilos

No lleva hoja propia: el icono lo pinta y lo viste [ver-relacionadas](../ver-relacionadas/).

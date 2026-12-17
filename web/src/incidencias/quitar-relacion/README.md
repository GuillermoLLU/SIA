# quitar-relacion (web)

Quitar una relación padre-hija, hecha en SIA o venida de Remedy, desde la pestaña Relaciones de la pantalla de trabajo de una issue tuya. El icono de quitar enlace (dos eslabones separados) lo pinta [ver-relacionadas](../ver-relacionadas/) dentro del nodo de cada hija cuya relación puedes quitar, y sale al pasar el ratón por encima. Esta feature lo atiende.

Al pulsarlo, el icono se apaga (así que no se pide ni se quita dos veces aunque se pulse varias) y pide confirmación: «¿Quitar la relación con {hija}?», con lo que pasa (deja de colgar de su padre y queda una nota [ACT] que lo corrige en la hija y en la padre) y el botón Quitar. Si no se confirma, no quita nada y el icono vuelve a encenderse. Si el bridge la quita, la familia de esa issue se vuelve a pintar con lo que devuelve (o el aviso de que no está relacionada con ninguna), Seguimiento se pone al día con la nota [ACT] y avisa en verde «Relación quitada.» o, si venía de Remedy (el bridge la anula en SIA), «Relación quitada en SIA. El cambio se hará también en Remedy en cuanto esté conectado.»; si no, avisa en rojo con su motivo y vuelve a encender el icono. Una relación quitada se vuelve a hacer con la caja + de Relaciones, que sale en cualquier incidencia tuya: sin familia, para buscar relaciones, y con familia, para añadir hijas o antecedentes.

## Cómo se invoca

`crearQuitar(raiz, { api, dialogos, avisar, avisarDelFallo, alQuitar })` no devuelve nada. La composición (`web/src/main.js`) la crea al montar la mesa con el cliente del bridge, los diálogos de la app (`ui/dialog.js`, para la confirmación), el aviso de la app, su aviso en rojo y, en `alQuitar(id, familia)`, el `repintar` de [ver-relacionadas](../ver-relacionadas/) y poner al día Seguimiento ([ver-seguimiento](../ver-seguimiento/)). La feature escucha en la raíz de la mesa el clic en el icono de quitar enlace, que lleva consigo el id de su issue y el de la hija.

## De qué depende

- El bridge: `DELETE /api/issues/:id/links` ([quitar-relacion](../../../../server/incidencias/quitar-relacion/)), que con la base comprueba que la issue es tuya y que la relación es suya, por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`, `deLaIssue`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto en el workspace del bridge, la issue tuya cogida (`cogidas`) y su relación de SIA en `SIA_E2E_ENLACES`.

La lógica pura (`ayudantes-reglas.js`: la pregunta de la confirmación y el aviso según la relación venga o no de Remedy) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; quitar, confirmar, no repetir y el fallo, unitarias con el DOM simulado y los diálogos falsos, y el e2e quita de verdad con el icono de quitar enlace y doble clic, tras confirmar, y comprueba que solo se ofrece en la relación de SIA.

Las pruebas encuentran el icono de quitar enlace por `data-quitar-relacion` y su `data-child`, el botón de confirmar del diálogo por su marca (`aceptar`), el grafo y su vacío por su marca `data-marca` (`arbol`, `sin-familia`) y el aviso de la app por la suya (`aviso`). El e2e no mira textos.

## Estilos

No lleva hoja propia: el icono lo pinta y lo viste [ver-relacionadas](../ver-relacionadas/).

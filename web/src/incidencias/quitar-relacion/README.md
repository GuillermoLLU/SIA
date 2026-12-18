# quitar-relacion (web)

Quitar una relación padre-hija de Remedy desde la pestaña Relaciones de la pantalla de trabajo de una issue tuya. El icono de quitar enlace (dos eslabones separados) lo pinta [ver-relacionadas](../ver-relacionadas/) dentro del nodo de cada hija cuya relación puedes quitar, y sale al pasar el ratón por encima. Esta feature lo atiende.

SIA aún no escribe en Remedy, así que no puede quitar la relación: deja las notas que lo corrigen y avisa de lo que falta hacer allí. Al pulsar el icono, se apaga (así que no se pide ni se quita dos veces aunque se pulse varias) y pide confirmación: «¿Quitar la relación con {hija}?», con lo que pasa (queda una nota [ACT] que lo corrige en la hija y en la padre, y la relación sigue en Remedy hasta que se quite allí) y el botón Quitar. Si no se confirma, no hace nada y el icono vuelve a encenderse. Si el bridge deja las notas, la familia de esa issue se vuelve a pintar con lo que devuelve (la misma de Remedy), Seguimiento se pone al día con las notas [ACT] y avisa en verde, durante 10 segundos, «Notas [ACT] guardadas. Falta quitar la relación en Remedy: {hija} como hija de {padre}.»; si no, avisa en rojo con su motivo y vuelve a encender el icono.

## Cómo se invoca

`crearQuitar(raiz, { api, dialogos, avisar, avisarDelFallo, alQuitar })` no devuelve nada. La composición (`web/src/main.js`) la crea al montar la mesa con el cliente del bridge, los diálogos de la app (`ui/dialog.js`, para la confirmación), el aviso de la app, su aviso en rojo y, en `alQuitar(id, familia)`, el `repintar` de [ver-relacionadas](../ver-relacionadas/) y poner al día Seguimiento ([ver-seguimiento](../ver-seguimiento/)). La feature escucha en la raíz de la mesa el clic en el icono de quitar enlace, que lleva consigo el id de su issue y el de la hija.

## De qué depende

- El bridge: `DELETE /api/issues/:id/links` ([quitar-relacion](../../../../server/incidencias/quitar-relacion/)), que comprueba que la issue es tuya y que la relación es suya, por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`, `deLaIssue`), el aviso de lo que falta quitar en Remedy (`ayudantes-remedy.js`, `faltaQuitarEnRemedy`) y cuánto dura (`constantes.js`, `AVISO_DE_REMEDY_MS`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto en el workspace del bridge, con la relación en Remedy, y la issue tuya cogida (`cogidas`).

La lógica pura (`ayudantes-reglas.js`: la pregunta de la confirmación y el aviso) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; quitar, confirmar, no repetir y el fallo, unitarias con el DOM simulado y los diálogos falsos, y el e2e quita de verdad con el icono de quitar enlace y doble clic, tras confirmar, comprueba que solo se ofrece en la relación de la issue, el aviso verde y que el grafo sigue.

Las pruebas encuentran el icono de quitar enlace por `data-quitar-relacion` y su `data-child`, el botón de confirmar del diálogo por su marca (`aceptar`), el grafo por su marca `data-marca` (`arbol`) y el aviso de la app por la suya (`aviso`).

## Estilos

No lleva hoja propia: el icono lo pinta y lo viste [ver-relacionadas](../ver-relacionadas/).

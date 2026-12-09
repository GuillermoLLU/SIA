# exportar-pdf (web)

«Exportar PDF» de las pestañas de una vista de Métricas: la vista previa del informe y guardarlo o imprimirlo. No tiene mitad en el bridge: el informe se compone en la web con lo que se ve.

- **La vista previa:** de tamaño fijo, con el informe en un marco del ancho útil de un A4 apaisado, tal como sale en el PDF, en tema claro aunque la app esté en oscuro. Mientras se compone, el logo de SIA late con «Generando vista previa…» y Exportar PDF está apagado. Se cierra con la ×, Escape o apretando en el fondo; apretar dentro y soltar fuera no la cierra, y un doble clic en el botón que la abre la abre una sola vez.
- **Las pestañas:** de partida, la que se está mirando. El «+» abre la lista de las demás de la vista, con casillas: se marcan varias y «Añadir (n)» las suma en el orden de la vista; un clic fuera de la lista la cierra. Con dos o más, cada una lleva su número y su ×, y se ordenan arrastrándolas (delante o detrás según en qué mitad de otra se suelten) o con ← y → con una elegida, que se queda con el foco. Cada cambio vuelve a componer el informe.

En toda la vista previa, el segundo clic de un doble clic no hace nada: el «+», las pestañas de su lista, Añadir, la × de una pestaña y Exportar PDF van una sola vez.
- **El informe:** el título para personas (lo que se compara o lo que se mira y las pestañas, como «Comparativa SISU vs. SGA: resumen y backlog»), la cabecera (la vista, las pestañas numeradas, el periodo, lo que se mira o se compara, los filtros, hasta dónde llegan los datos y cuándo se generó), el logo de SIA arriba a la derecha y cada pestaña con su título; con varias, numeradas y de la segunda en adelante en hoja nueva.
- **Exportar PDF:** en la app de escritorio lo guarda directamente (`window.sia.savePdf`), avisa de dónde y cierra la vista previa; si no se puede, avisa del fallo, y si se cancela, nada. En el navegador abre el diálogo de impresión del marco. Mientras guarda no vuelve a guardar.

## Cómo se invoca

`abrirExportarPdf({ opciones, elegidas, contenidoDe, logo, vars, avisar })` abre la vista previa. La vista de Métricas la llama desde «Exportar PDF» de su barra de filtros por `exportarPdf`, que le da la composición (`web/src/main.js`, `montarMetricas`), con:

- `opciones`: las pestañas de la vista, `[[clave, nombre]]`; `elegidas`: las de partida.
- `contenidoDe(claves)`: lo que pone la vista para esas pestañas, con los mismos filtros: `{ vista, periodo, lados, frente, sujeto, comparando, filtros, datos, arriba, pestanas: [{ nombre, html }], colores }`. Con él compone el informe.

Y de la composición:

- `logo`: el de la app, para la espera y, como dirección completa, para el informe.
- `vars`: las variables del tema claro de las vistas previas ([colores-para-imprimir](../../apariencia/colores-para-imprimir/)).
- `avisar`: el aviso de la app.

## De qué depende

- No habla con el bridge. De la app de escritorio, `window.sia.savePdf` (`electron/main.js`), si está.
- Compartido de métricas ([compartido](../compartido/)): el marco de las ventanas (`abrirVentana` y `ventana.css`, con la ×, los botones y el principal).
- Compartido global: `ui/sin-repetir.js` (`sinRepetir`) y `ui/html.js` (`esc`); la lista de SIA (`.pick-list`, de `style.css`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (`conDom` y `asentar`) y `ayudantes-marcas.js` (`conMarca`), en las unitarias, con los temporizadores y el reloj falsos de `node:test` y `mock.timers` en las de la cabecera; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`), `conMarca` y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado con la cabecera de la consulta (`pruebas/constantes-e2e.js`, copia del de [borrar-historico](../borrar-historico/)) que carga en el bridge desde la página antes de exportar.

La lógica pura (`ayudantes-cabecera.js`: el título y la cabecera; `ayudantes-informe.js`: las partes del informe y su documento; `ayudantes-pestanas.js`: la barra de las pestañas y cómo se mueven) lleva unitarias y mutantes; la vista previa, el marco, el documento y el PDF (`exportar-pdf.js`, `ayudantes-vista-previa.js`, `ayudantes-ventana.js`, `ayudantes-documento.js`, `ayudantes-marco.js` y `ayudantes-pdf.js`), unitarias con el DOM simulado y el e2e, que abre la vista previa desde Métricas con un doble clic, añade, ordena y quita pestañas, exporta con un doble clic y la cierra con un clic fuera pero no al soltar fuera.

Las pruebas encuentran la vista previa, su título, la ×, las pestañas, la lista del «+», la espera con su logo, el informe y Exportar PDF por su marca `data-marca` (`vista-previa`, `titulo-de-la-vista-previa`, `cerrar-la-vista-previa`, `pestanas-de-la-vista-previa`, `lista-de-pestanas`, `espera-de-la-vista-previa`, `logo-de-la-espera`, `informe-de-la-vista-previa` y `exportar-el-pdf`), y cada pestaña y lo de la lista del «+» por su `data-key`, `data-drop`, `data-add-btn`, `data-add-opt` y `data-add-apply`; el e2e abre la vista previa con el `data-export-tab` de Métricas. El e2e no mira textos.

## Estilos

`exportar-pdf.css`, después de `compartido/ventana.css`: la vista previa de tamaño fijo, la barra de las pestañas con su «+» y su lista, las fichas que se arrastran con su número, la hoja A4 con su marco y la espera. Las fichas, el «+», las casillas y el logo que late los usa también la vista de Métricas, aún en `web/src/metrics`: cada una lleva su copia. Los estilos de impresión del informe van con el documento (`CSS_DE_IMPRESION`, en `constantes.js`).

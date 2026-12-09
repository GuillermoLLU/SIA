# colores-para-imprimir

Las variables CSS del tema claro, «nombre: valor» separadas por «; », aunque se esté usando el oscuro: lo que se imprime va siempre en claro. Un tema desconocido o ausente da el claro.

## Cómo se invoca

`coloresParaImprimir()`. La composición (`web/src/main.js`) se las da a [exportar-pdf](../../metricas/exportar-pdf/) en `vars` al abrir la vista previa.

## De qué depende

- Compartido de apariencia: `temaDe`, `elOtroTema`, `variablesDe` y `CLAVE_DEL_TEMA`.
- Del navegador: `localStorage`.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (`conDom` y `conAlmacen`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: siempre las del claro y su formato), con mutantes (`mutantes.js`), y con el oscuro en uso (`imprimir.test.js`). No lleva e2e propio: nadie la usa directamente; su efecto lo prueba el e2e de [exportar-pdf](../../metricas/exportar-pdf/), que abre la vista previa.

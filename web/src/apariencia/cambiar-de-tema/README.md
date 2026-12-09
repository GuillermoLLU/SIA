# cambiar-de-tema

El tema en marcha: al montarse aplica el guardado (o el claro, si no hay o es de una versión anterior) y el botón claro/oscuro de Configuración cambia al otro, una sola vez aunque se haga doble clic. Aplicar un tema pinta sus variables CSS, marca el modo en `<html data-mode>` (para lo que no sale de las variables, como los colores de las gráficas), guarda el tema y la copia de sus colores, y deja en el botón a qué tema lleva («Modo oscuro» o «Modo claro») y si está en el oscuro (`data-dark`, que elige el sol o la luna).

## Cómo se invoca

`montarElCambioDeTema({ boton })`, desde `web/src/main.js`, con `#theme-toggle`.

## De qué depende

- Compartido de apariencia: `temaDe`, `elOtroTema` y `variablesDe`, y `CLAVE_DEL_TEMA` y `CLAVE_DE_LOS_COLORES`.
- Compartido global: `ui/doble-clic.js` (`esUnClicDeMas`).
- Del navegador: `localStorage`.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (`conDom` y `conAlmacen`), `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

Pinta las variables con su copia de `pintarLasVariables` (`ayudantes-pintar.js`), que lleva también [pintar-el-tema-guardado](../pintar-el-tema-guardado/).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: qué dice el botón y el modo de cada tema), con mutantes (`mutantes.js`), y el botón con el DOM simulado (`tema.test.js`: sin tema guardado, con el oscuro, cambiar, doble clic y un tema desconocido). El e2e cambia al oscuro con doble clic (una sola vez) y comprueba que se queda al recargar. Las pruebas encuentran el botón por su marca `data-marca` (`claro-u-oscuro`).

## Estilos

`cambiar-de-tema.css`: el botón (`.theme-toggle`) y el sol o la luna según el tema (`.theme-sun` y `.theme-moon`).

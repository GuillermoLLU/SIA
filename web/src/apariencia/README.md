# apariencia (web)

Los dos temas de SIA, claro y oscuro, de la guía de Inditex (Sewing IOP DS): solo cambian colores, nunca la tipografía. Elegir uno, pintarlo antes de que exista la app y dar los colores del claro para imprimir.

| Feature | Qué hace | Por dónde entra |
|---|---|---|
| [cambiar-de-tema](cambiar-de-tema/) | Aplica el tema guardado y cambia al otro con el botón claro/oscuro, y lo guarda | Configuración, junto a la × |
| [pintar-el-tema-guardado](pintar-el-tema-guardado/) | Pinta los colores del último tema en las pantallas que salen al arrancar, antes de que exista la app | Sale sola: el candado y el inicio de sesión |
| [colores-para-imprimir](colores-para-imprimir/) | Las variables del tema claro, aunque se use el oscuro, para las vistas previas que se imprimen | Exportar PDF de Métricas, por la composición |

La composición (`web/src/main.js`) monta el botón con `montarElCambioDeTema`, pasa `pintarElTemaGuardado` a la puerta del candado y a la del inicio de sesión ([acceso](../acceso/)) y llama a `coloresParaImprimir` al abrir Exportar PDF ([exportar-pdf](../metricas/exportar-pdf/)).

## Compartido

- `compartido/ayudantes-temas.js`: las variables CSS de unos colores (`variablesDe`). Lo usan las tres features.
- `compartido/pruebas/ayudantes.js`: el almacén del navegador como `localStorage` mientras dura una prueba con el DOM simulado (`conAlmacen`), que usan las pruebas de las tres.

Sus pruebas, con mutantes, en `compartido/pruebas/`. Los dos temas (`TEMAS`), el tema de un id (`temaDe`) y el otro tema (`elOtroTema`) los usan solo [cambiar-de-tema](cambiar-de-tema/) y [colores-para-imprimir](colores-para-imprimir/), que llevan su copia; dónde se guarda el tema elegido (`CLAVE_DEL_TEMA`, `sia-theme`), también esas dos; y la copia de sus colores para las pantallas de arranque (`CLAVE_DE_LOS_COLORES`, `sia-theme-ui`), cambiar-de-tema y [pintar-el-tema-guardado](pintar-el-tema-guardado/).

## Datos

En el navegador: el tema elegido (`sia-theme`) y la copia de sus colores (`sia-theme-ui`).

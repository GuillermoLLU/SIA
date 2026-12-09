# apariencia (web)

Los dos temas de SIA, claro y oscuro, de la guía de Inditex (Sewing IOP DS): solo cambian colores, nunca la tipografía. Elegir uno, pintarlo antes de que exista la app y dar los colores del claro para imprimir.

| Feature | Qué hace | Por dónde entra |
|---|---|---|
| [cambiar-de-tema](cambiar-de-tema/) | Aplica el tema guardado y cambia al otro con el botón claro/oscuro, y lo guarda | Configuración, junto a la × |
| [pintar-el-tema-guardado](pintar-el-tema-guardado/) | Pinta los colores del último tema en las pantallas que salen al arrancar, antes de que exista la app | Sale sola: el candado y el inicio de sesión |
| [colores-para-imprimir](colores-para-imprimir/) | Las variables del tema claro, aunque se use el oscuro, para las vistas previas que se imprimen | Exportar PDF de Métricas, por la composición |

La composición (`web/src/main.js`) monta el botón con `montarElCambioDeTema`, pasa `pintarElTemaGuardado` a la puerta del candado y a la del inicio de sesión ([acceso](../acceso/)) y llama a `coloresParaImprimir` al abrir Exportar PDF ([exportar-pdf](../metricas/exportar-pdf/)).

## Compartido

- `compartido/constantes.js`: los dos temas (`TEMAS`, con los colores de la interfaz de cada uno) y dónde se guardan en el navegador (`CLAVE_DEL_TEMA`, `sia-theme`, el tema elegido; y `CLAVE_DE_LOS_COLORES`, `sia-theme-ui`, la copia de sus colores para las pantallas de arranque).
- `compartido/ayudantes-temas.js`: el tema de un id (`temaDe`; uno desconocido, el claro), el otro tema (`elOtroTema`) y las variables CSS de unos colores (`variablesDe`). Lo usan las tres features.

Sus pruebas, con mutantes, en `compartido/pruebas/`.

## Datos

En el navegador: el tema elegido (`sia-theme`) y la copia de sus colores (`sia-theme-ui`).

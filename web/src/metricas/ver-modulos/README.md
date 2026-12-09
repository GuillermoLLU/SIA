# ver-modulos (web)

La pestaña «Módulos y focos» de Métricas: los módulos, centros y problemas que concentran el trabajo. Sale en Servicio, en Técnicas y en Equipo; los datos los calcula [ver-metricas](../../../../server/metricas/ver-metricas/) del bridge y la vista de Métricas los da ya en su modelo.

- **Del periodo** (de partida) o **Abiertas ahora**, con el selector de arriba (`data-mod-mode`), que no sale en Servicio ni en Equipo (solo del periodo). Abiertas ahora es lo abierto a fecha de la última carga, se abriera cuando se abriera: se pinta con todo lo cargado y solo lo abierto, y al acabar el periodo y los filtros vuelven a ser los de antes.
- **Foco en módulos:** Prioridad × Módulo, la ficha de los módulos, quién lleva cada módulo y Tema × Módulo.
- **Quién lleva cada módulo**, solo si el primer lado no es de personas: los 15 módulos con más incidencias con responsable, cuántas personas tocan cada uno, cuántas llevan entre todas el 80 % (de la que más a la que menos) y las tres que más llevan. Clic en un módulo o en una persona para filtrar.
- **Foco en centros:** la ficha de los centros, con el módulo que más les falla y sus major incidents, y Centro × Módulo.
- **Foco en problemas:** la ficha de los problemas por tema, con en cuántos centros pasan y, si es un solo problema, si se cierra siempre igual.
- **Comparando:** no compara empresas (se ve solo la primera, con un aviso); con personas, «Qué toca cada uno», y la empresa, por persona de su equipo.
- **En Equipo:** lo resuelto con técnico, en dos mapas de calor, técnico × módulo y técnico × centro, que filtran.

## Cómo se invoca

`crearPestanaModulos(t)` devuelve la pestaña, que pinta su HTML con `(filas, opciones)`: las filas de lo que se mira y `opciones.face`, la vista. `t` son las herramientas comunes de las pestañas de Métricas (el modelo, los gráficos, la rejilla…), que crea la vista de Métricas. La composición (`web/src/main.js`, `montarMetricas`) se la pasa a la vista en `pestanas.modulos`.

## De qué depende

- No habla con el bridge: todo sale del modelo que le da la vista.
- Compartido de métricas ([compartido](../compartido/)): los formatos (`numero` y `enPorcentaje`), el periodo en palabras (`periodoEnPalabras`), en el tooltip de «Del periodo», el título de cada sección (`seccion`), lo que más tiene (`losQueMas`) y la mezcla comparada (`mezclaComparada`), con su hoja, y lo que no tiene clave (`sinClave`).
- Compartido global: `ui/html.js` (`esc`); y, solo en las pruebas, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y, en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`) y `E2E` (`ui/pruebas/constantes.js`), con un CSV inventado que carga en el bridge (`pruebas/ayudantes-e2e.js` y `pruebas/constantes-e2e.js`).

La marca de major incident (`MAYOR`) es copia de la del modelo de `web/src/metrics`, que la calcula el bridge.

Las pruebas unitarias pintan la pestaña con un modelo y unas herramientas de prueba (`pruebas/ayudantes.js`), que dejan ver con qué se llama a cada mapa, ficha y tarjeta, y comparan con lo esperado (`pruebas/constantes-salidas.js`); los focos (`ayudantes-focos.js`) llevan las suyas, con los límites (`pruebas/constantes-limites.js`). Comparando, también con más módulos, centros y temas de los que caben (los 12, los 8 y los 8 primeros y el resto). Todo lleva mutantes. El e2e abre la pestaña en Técnicas y en Servicio con un CSV inventado sin técnicos de Indra, así que quién lleva cada módulo dice que no hay datos: las tablas con datos las cubren las unitarias.

Las pruebas encuentran el selector y el aviso de quién lleva cada módulo sin datos por su marca `data-marca` (`modo-de-modulos` y `sin-duenos`; la tabla, `duenos-de-los-modulos`), los botones del selector por su `data-mod-mode`, las vistas y las pestañas por su `data-face` y `data-tab`, y vuelve a las vistas por `ir-a-metricas`.

## Estilos

`ver-modulos.css`: quién lleva cada módulo, con las tres personas que más llevan, cada una con su parte y en color al pasar por encima o si es la elegida. Antes, la hoja de la mezcla del compartido. El resto de la pestaña usa las clases de la hoja de Métricas (`web/src/metrics/metrics.css`), con sus colores.

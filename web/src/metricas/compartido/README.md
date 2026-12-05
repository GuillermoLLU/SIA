# compartido de métricas (web)

Lo que usan tres o más features del dominio métricas de la web, y nada más.

| Pieza | Qué es | Quién lo usa |
|---|---|---|
| `abrirVentana(html)` (`ventana.js`) | Abre una ventana encima de la app: pone su `html` en un fondo (`.mt-modal-back`) al final de la página y le da el foco. Se cierra con Escape, apretando en el fondo (no al apretar dentro y soltar fuera, ni con la segunda pulsación de un doble clic, la del clic que la abrió) o con un clic en lo que lleve `data-close`; devuelve `{ fondo, cerrar }` | [construir-sql](../construir-sql/), [cargar-csv](../cargar-csv/), [borrar-historico](../borrar-historico/), [primera-carga](../primera-carga/) y [exportar-pdf](../exportar-pdf/) |
| `ventana.css` | El fondo de una ventana con los colores de las ventanas (`--mt-line`, `--mt-card`, `--mt-soft`, `--mt-bad`, `--mt-low` y `--mt-sel`), la ventana con su cabecera, su título, su × (`.mt-modal-x`), su cuerpo y su pie, los botones (`.mt-btn`), el principal del pie (`.mt-primary`) y la pista (`.mt-modal-hint`). Cada feature la importa antes que su propia hoja | construir-sql, cargar-csv, borrar-historico, primera-carga y exportar-pdf; actualizar-metricas, por los botones (su Cancelar) |
| `crearTarjeta({ marca, avanceDe, pintar })` (`tarjeta.js`) | La tarjeta de avance de una tarea, en una capa (`.mt-loading`) con su `marca`: `set(avance)` guarda el último avance del bridge (uno vacío no borra el anterior) y cuándo empezó su fase; `tick()` pide a `avanceDe(último, { elapsed, faseMs })` la vista (lo que lleva desde que se creó y desde que empezó su fase) y la `pinta`, con el porcentaje más alto al que ha llegado: la barra nunca retrocede | [cargar-csv](../cargar-csv/), [borrar-historico](../borrar-historico/) y [actualizar-metricas](../actualizar-metricas/), cada una con sus fases, su tarjeta y su marca |
| `ponerLaCapa({ raiz, api }, tarjeta)` (`capa.js`) | Tapa la vista con la tarjeta: la sube arriba del todo, le pone `mt-updating`, deja a sus hijos `inert`, pone la tarjeta encima ya pintada y pregunta el avance al bridge cada 400 ms (si una pregunta falla, sigue con el último) y repinta cada 200 ms. Devuelve `{ parar, quitar }`: `parar()` deja de preguntar y de pintar con la vista aún tapada (para pintar el 100 %); `quitar()`, además, quita la tarjeta y deja usar la vista | cargar-csv, borrar-historico y actualizar-metricas |
| `supuesto(usual, ms)`, `porcentaje(elapsed, s)` y `quedaTexto(s)` (`ayudantes-avance.js`) | Lo que le queda a una fase sin cifras (lo que suele tardar menos lo que lleva, nunca menos del 15 %), el porcentaje de tiempo (lo que lleva frente a lo que lleva más lo que queda, hacia abajo y nunca 100) y lo que queda en palabras («Casi está», segundos de cinco en cinco, un minuto o varios) | cargar-csv, borrar-historico y actualizar-metricas |
| `constantes.js` | `ASENTADO_MS` (antes de dos segundos, el ritmo de una fase no dice nada) y `CALCULANDO` («Calculando cuánto queda…»), que usan las tres en su estimación; el resto es de la capa | cargar-csv, borrar-historico y actualizar-metricas |
| `capa.css` | La capa encima de la vista (`.mt-view.mt-updating`, `.mt-loading`) con los colores que usan sus reglas (`--mt-low`, `--mt-line`, `--mt-card` y `--mt-track`), la tarjeta (el porcentaje, la barra con su brillo, la fase con lo que queda, el detalle, los pasos con el de ahora y la nota) y sus animaciones, sin ellas si se piden menos. Cada feature la importa antes que su propia hoja, que añade lo suyo (los pasos hechos, Cancelar) | cargar-csv, borrar-historico y actualizar-metricas |


## De qué depende

- El bridge: el avance de la tarea en curso (`GET /api/metrics/progress`, [ver-avance](../../../../server/metricas/ver-avance/)), con su acceso (`ayudantes-bridge.js`, `avanceDelBridge`).
- Del navegador: `inert`.
- Compartido global: `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (`conDom`, `asentar` y `tecla`) y `ayudantes-marcas.js` (`conMarca`), con una ventana, una vista y una tarjeta de prueba (`pruebas/constantes.js` y `pruebas/ayudantes.js`), una red falsa para el avance y los temporizadores y el reloj falsos de `node:test`.

Las pruebas van en `pruebas/`, con Escape en ficheros aparte porque `onEscape` engancha su escucha una sola vez por proceso. La lógica pura (`ayudantes-avance.js` y `ayudantes-bridge.js`) lleva unitarias y mutantes; la ventana, la tarjeta y la capa, unitarias con el DOM simulado.

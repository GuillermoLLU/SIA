# ventana-de-configuracion

La ventana de Configuración. Al abrirse enseña una caja por sección; pulsar una enseña solo esa sección y la flecha para volver. El título dice adónde lleva la flecha: con una pantalla a todo el ancho dentro de una sección (la ficha de alguien, los roles), a la sección de la que viene; con el formulario de un enlace a todo el ancho encima de una sección, a esa sección; si no, a las cajas («Configuración»). El título nuevo entra difuminado, salvo si el sistema pide menos movimiento. Abajo, la versión de SIA (`SIA` si no se puede leer). Se cierra con la ×, con un clic en el fondo (no si se empezó a pulsar dentro, ni con el segundo clic de un doble clic) o desde fuera.

## Cómo se invoca

`montarLaVentanaDeConfiguracion({ api })`, desde `web/src/main.js`. Devuelve `{ onOpen(fn), onPane(fn), setFull(on, volver, padre), showSide(on), showBox(seccion, on), open(seccion), close() }`: lo que se hace al abrir y al entrar en una sección, una sección a todo el ancho con su vuelta, el formulario lateral de un enlace, enseñar o quitar una caja (si se quita la de la sección en la que se está, se vuelve a las cajas), abrir, también ya en una sección, y cerrar. Lo usan [conectar-jira](../conectar-jira/), [conectar-snowflake](../conectar-snowflake/), [claves-de-github](../claves-de-github/) y, por la composición, las features de otros dominios que viven en Configuración.

## De qué depende

- Bridge: `GET /api/config`, solo para la versión.
- Compartido global: `ui/dom.js` (`prefersReducedMotion`).
- El HTML de la ventana está en `web/index.html` (`#settings-modal`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js`, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: la cabecera y la versión), con mutantes (`mutantes.js`), y la ventana con el DOM simulado (`ventana.test.js`: abrir, sin bridge, las cajas y la flecha, a todo el ancho y lateral, quitar y enseñar cajas, cerrar y la animación del título). Los e2e abren Configuración desde la inicial, entran en Conexiones, vuelven, la cierran con la × y con un clic en el fondo, y comprueban que empezar a pulsar dentro y soltar fuera no la cierra. Las pruebas encuentran sus piezas por su marca `data-marca` (`ventana-de-configuracion`, `inicio-de-configuracion`, `abrir-conexiones`, `conexiones`, `volver-en-configuracion`, `titulo-de-configuracion`, `cerrar-configuracion` y `version-de-sia`).

## Estilos

`ventana-de-configuracion.css`: la ventana centrada y de tamaño fijo (`#settings-modal` y `.settings-modal`, con su entrada desde la barra de arriba), las cajas (`.settings-boxes` y `.settings-box`), la flecha (`.settings-back`), las secciones (`.settings-pane`) y el cuerpo con su pie, la sesión y la versión (`.settings-layout`, `.settings-main`, `.settings-foot`, `.settings-session` y `.settings-version`). El fondo y la cabecera de las ventanas (`.modal-overlay`, `.modal-head`…) y los campos y avisos de los formularios (`.settings-input`, `.settings-status`…) siguen en `web/src/style.css`, porque los usan también los diálogos y otras secciones.

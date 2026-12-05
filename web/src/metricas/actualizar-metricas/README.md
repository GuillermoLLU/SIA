# actualizar-metricas (web)

«Actualizar y generar informe» de Métricas, y la carga que pide la ventana de la primera carga ([primera-carga](../primera-carga/)) con la base vacía. Es la mitad web de [actualizar-metricas](../../../../server/metricas/actualizar-metricas/).

- **Antes de empezar:** pregunta al bridge si se llega a Snowflake. Fuera de la VPN o sin los certificados del cliente, tapa Métricas con el aviso de la red del cliente (el mismo que el inicio de sesión), sin enseñar un avance que no va a llegar y con el foco en «Reintentar». Reintentar se apaga, dice «Comprobando…» y vuelve a probar: si sigue faltando, el aviso se sacude; si ya se llega, lo quita y actualiza con el mismo periodo. Apretar en el fondo, fuera de su tarjeta, lo cierra; apretar dentro y soltar fuera (al seleccionar su texto y pasarse), no. Si falla por otra cosa, lo dice.
- **Actualizar:** deja el botón de Métricas ocupado («Actualizando…»), sube Métricas arriba del todo y la tapa con la capa de avance: el porcentaje, la barra, la fase (preparar el conector, conectar con Snowflake, traer lo nuevo y lo cambiado, recalcular el informe y traer los tickets de Jira) con lo que queda, su detalle y los pasos hechos, el de ahora y los que faltan. Pregunta el avance al bridge cada 400 ms y repinta cada 200 ms; si una pregunta falla, sigue con lo último. La barra nunca retrocede y no llega al 100 % hasta acabar. Con la base vacía, manda el periodo elegido en la ventana de la primera carga.
- **Al acabar:** el 100 % con «Abriendo las métricas con los datos nuevos…» un momento (450 ms); abre los datos nuevos en Métricas, quita la capa y avisa de cuántas son nuevas y cuántas actualizadas (o de que no hay cambios), con lo que diga Jira detrás.
- **Cancelar:** se apaga, dice «Cancelando…» y se lo pide al bridge; no se puede al recalcular. Si el bridge la cancela, la actualización acaba con su aviso («Cancelado: no ha entrado nada nuevo.»); si ya no puede o no se llega a él, Cancelar vuelve a estar a mano y la actualización sigue.
- **Si falla** (el bridge, Snowflake, la red o leer los datos nuevos): quita la capa, deja el botón libre y dice por qué; si es por la red del cliente, con su aviso y su «Reintentar».

Mientras está en curso, pedirla otra vez (dos clics, o Reintentar y el botón) no hace nada.

## Cómo se invoca

`prepararActualizarMetricas({ raiz, api, avisar, alEmpezar, alFallar, alAcabar })` devuelve la acción `actualizar(rango)`, que no se repite mientras está en curso (`ui/sin-repetir.js`). La composición (`web/src/main.js`, `montarMetricas`) la prepara una vez y se la pasa a la vista de Métricas como `actualizar`, que la llama desde su botón sin periodo; y la enlaza con la ventana de la primera carga, que la llama con el periodo elegido (`{ from, to }`). Con:

- `raiz`: la raíz de la vista de Métricas, que tapan la capa y el aviso de la red (y a cuyos hijos ponen `inert` mientras están).
- `api`: el cliente del bridge de la app (`ui/api.js`).
- `avisar`: el aviso de la app.
- `alEmpezar()`: el botón de Métricas ocupado; la composición lo enlaza con `ocupar()` de la vista.
- `alFallar()`: el botón libre otra vez; la composición lo enlaza con `soltar()` de la vista.
- `alAcabar(datos)`: abrir los datos nuevos (o Métricas sin datos, si la base sigue vacía); la composición lo enlaza con `abrir(datos)` de la vista.

## De qué depende

- El bridge, con su acceso (`ayudantes-bridge.js`): si se llega a Snowflake (`GET /api/metrics/ready`, [comprobar-snowflake](../../../../server/metricas/comprobar-snowflake/)), actualizar (`POST /api/metrics/update`, con `{ from, to }` solo si hay periodo), cancelar (`POST /api/metrics/cancel`, [cancelar-carga](../../../../server/metricas/cancelar-carga/)) y los datos nuevos (`GET /api/metrics`, [ver-metricas](../../../../server/metricas/ver-metricas/)).
- Del navegador: `inert`.
- Compartido de métricas ([compartido](../compartido/)): la capa de avance (`ponerLaCapa`, `crearTarjeta`, `capa.css`, el porcentaje, lo que queda en palabras, lo que suele quedar de una fase y su avance en el bridge), las cifras de los formatos (`numero`) y, para Cancelar, los botones de `ventana.css`.
- Compartido global: `ui/sin-repetir.js` (`sinRepetir`), `ui/net-warning.js` (`isNetWarning`), `ui/net-warning-view.js` (`netWarningHtml` y `shake`) y `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (`conDom` y `asentar`) y `ayudantes-marcas.js` (`conMarca`), en las unitarias, con una red falsa propia (`pruebas/ayudantes.js`) y los temporizadores y el reloj falsos de `node:test`; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, `abrirSia`), `conMarca` y `E2E` (`ui/pruebas/constantes.js`), con el Snowflake falso y el DNS de dentro o fuera de la VPN del bridge de métricas (`server/metricas/compartido/pruebas/snowflake-falso.js`, cargado con `--import`), una incidencia inventada (`pruebas/constantes-e2e.js`) y el usuario de Snowflake en la configuración de la prueba (`abrirConSnowflake`, en `pruebas/ayudantes-e2e.js`).

La tarjeta con Cancelar y el 100 % del final es copia de la de [cargar-csv](../cargar-csv/), con sus cinco fases. Las cifras con los miles separados las toma del compartido de métricas.

La lógica pura (`ayudantes-estimacion.js`: en qué fase va y lo que queda; `ayudantes-avance.js`: el porcentaje, el detalle y la tarjeta; `ayudantes-aviso.js`: el aviso al acabar; y `ayudantes-bridge.js`) lleva unitarias y mutantes; la actualización, el aviso de la red, la capa y la tarjeta (`actualizar-metricas.js`, `ayudantes-actualizacion.js`, `ayudantes-red.js`, `ayudantes-capa.js` y `ayudantes-tarjeta.js`), unitarias con el DOM simulado y el e2e, que hace la primera carga, actualiza con un doble clic y enseña el aviso fuera de la VPN, que no se cierra al arrastrar desde su tarjeta hasta el fondo.

Las pruebas encuentran la capa, su tarjeta, su porcentaje, su barra, su fase, lo que queda, su detalle, sus pasos y su Cancelar, y el aviso de la red, por su marca `data-marca` (`capa-de-la-actualizacion`, `tarjeta-de-la-actualizacion`, `porcentaje-de-la-actualizacion`, `barra-de-la-actualizacion`, `fase-de-la-actualizacion`, `queda-de-la-actualizacion`, `detalle-de-la-actualizacion`, `pasos-de-la-actualizacion`, `cancelar-la-actualizacion` y `aviso-de-red-de-la-actualizacion`); Reintentar, por su `data-net-retry`; el e2e pulsa el botón de Métricas por su `data-update`, el de la ventana de la primera carga por su `data-go` y las vistas del menú por su `data-face`. El e2e no mira textos.

## Estilos

`actualizar-metricas.css`, después de `compartido/ventana.css` y `compartido/capa.css`: el color del fondo de Cancelar al pasar por encima (`--mt-soft` en la capa), los pasos hechos y Cancelar en sus dos estados, copia de los de cargar-csv. El aviso de la red usa la capa y la tarjeta del compartido y los estilos del aviso de `ui/net-warning.css`.

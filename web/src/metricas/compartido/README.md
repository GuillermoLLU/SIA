# compartido de métricas (web)

Lo que usan tres o más features del dominio métricas de la web, y nada más.

| Pieza | Qué es | Quién lo usa |
|---|---|---|
| `abrirVentana(html)` (`ventana.js`) | Abre una ventana encima de la app: pone su `html` en un fondo (`.mt-modal-back`) al final de la página y le da el foco. Se cierra con Escape, apretando en el fondo (no al apretar dentro y soltar fuera) o con un clic en lo que lleve `data-close`; devuelve `{ fondo, cerrar }` | [construir-sql](../construir-sql/), [cargar-csv](../cargar-csv/) y [borrar-historico](../borrar-historico/) |
| `ventana.css` | El fondo de una ventana con los colores que usan estas reglas (`--mt-line`, `--mt-card` y `--mt-soft`), la ventana con su cabecera, su título, su cuerpo y su pie, y los botones (`.mt-btn`). Cada feature la importa antes que su propia hoja | construir-sql, cargar-csv y borrar-historico |

`web/src/metrics`, que aún no está migrada, lleva su propio marco para la ventana de la primera carga.

## De qué depende

- Compartido global: `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (`conDom` y `tecla`) y `ayudantes-marcas.js` (`conMarca`), con una ventana de prueba (`pruebas/constantes.js`).

Las pruebas del marco van en `pruebas/`, con Escape en ficheros aparte porque `onEscape` engancha su escucha una sola vez por proceso. No lleva lógica pura, así que no tiene mutantes.

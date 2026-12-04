# hilo (web)

Pinta lo dicho en un chat. Lo de la persona va en una burbuja a la derecha, tal como lo escribió, con sus adjuntos aparte: la línea que es la ruta de un adjunto subido se enseña como imagen o como enlace. Lo que aún no tiene el eco de Copilot va apagado. Lo de Copilot va a la izquierda con su Markdown. Las herramientas van plegadas, con su detalle y su resultado; las seguidas, en un bloque «N pasos». Lo que Copilot pregunta o propone y el aviso de que no tiene sesión los pintan sus tarjetas.

Solo repinta las filas que cambian, y lo desplegado sigue desplegado. Un doble clic en el título de un desplegable, de una herramienta o de una tarjeta (como «Ver detalle» de una pregunta de Copilot), lo abre o lo cierra una sola vez: el segundo clic no cuenta.

## Cómo se invoca

`crearHilo({ casa, apiBase, tarjetas })`, desde [conversacion](../conversacion/), que la recibe de `web/src/main.js`. `apiBase` es la dirección del bridge, para los adjuntos; `tarjetas` da, por el tipo de la fila (`pregunta`, `plan` y `sin-sesion`), su `html(fila)` y su `alPulsar(elemento, fila)`. Devuelve `{ pintar }`: `pintar(piezas, pedidos)` pinta las piezas que cuenta el bridge, con lo que Copilot espera, y da las filas.

## De qué depende

- El bridge cuenta las piezas ([contar-lo-que-dice](../../../../server/asistente/contar-lo-que-dice/) y [ponerse-al-dia](../../../../server/asistente/ponerse-al-dia/)) y sirve los adjuntos ([ver-adjunto](../../../../server/asistente/ver-adjunto/)).
- Compartido del dominio: `compartido/markdown.js` (`MARKDOWN`) y `markdown.css`.
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), en las unitarias; `ui/pruebas/ayudantes-marcas.js` (`conMarca`), en las unitarias y el e2e; y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat` y `escribir`) y `constantes.js` (`ACABADO`), en el e2e.

La lógica pura (`ayudantes-filas.js` y `ayudantes-reglas.js`) y lo que pinta (`ayudantes-vista.js`) llevan unitarias y mutantes; pintar, repintar y los clics (`ayudantes-pintar.js`), unitarias con el DOM simulado y el e2e.

Qué extensiones son de imagen lo dice aquí y en [adjuntar](../adjuntar/), y el nombre sin su turno lo quita aquí y en [caja-de-escribir](../caja-de-escribir/), cada uno con su copia. La burbuja de Copilot se dibuja aquí y en [en-directo](../en-directo/), cada uno con sus estilos.

## Estilos

`hilo.css`.

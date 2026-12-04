# ver-el-traspaso (web)

La caja de la marca «Traspasada» de una issue: al pasar el ratón por su icono, o al llegar a él con el teclado, sale a la vista quién te la traspasó, cuándo y por qué. La caja vive dentro de su fila, en una columna con scroll que la recortaría, así que al enseñarla se saca encima de todo y se coloca sobre la ventana: encima del icono si cabe con su margen y, si la fila está arriba del todo, debajo; centrada sobre el icono, sin salirse por los lados.

Se esconde, y vuelve a su fila, al salir del icono (salvo hacia algo de dentro del icono), al perder el foco, al pasar a otro icono, que enseña la suya, y al desplazar cualquier lista.

## Cómo se invoca

`crearCajaDeTraspaso(raiz)` devuelve `{ esconder(), soltar() }`. La composición (`web/src/main.js`) se la da tal cual a la mesa (`web/src/issues/issues-view.js`, aún sin migrar), porque no usa el bridge; la mesa la monta en su raíz, donde escucha los iconos de todas las filas que pinten las features (en curso, resueltas, Seguimiento y Relacionadas).

- `esconder()`: la esconde si hay una a la vista; la mesa lo llama antes de repintarse o de abrir una issue, porque una caja sacada encima de todo se quedaría flotando.
- `soltar()`: al salir de Issues, deja de escuchar.

## De qué depende

- La marca y su caja que pinta la fila (`traspasadaHtml`, en el compartido de incidencias, [compartido](../compartido/)), con sus estilos (`fila.css`), que la dejan escondida.
- Del navegador: dónde está el icono y cuánto mide la caja (`getBoundingClientRect`) y el ancho de la ventana.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con una issue tuya en el workspace del bridge y su traspaso (`SIA_E2E_TRASPASOS`).

Ya no está en `web/src/issues/tip.js`, que desaparece.

La lógica pura (`ayudantes-reglas.js`: dónde va la caja) lleva unitarias y mutantes; enseñarla y esconderla, unitarias con el DOM simulado y el e2e.

Las pruebas encuentran el icono y su caja por su marca `data-marca` (`traspaso`, `caja-del-traspaso`), que pone la fila del compartido. El e2e no mira textos.

## Estilos

`ver-el-traspaso.css`: la caja a la vista (con la clase `show`, que solo pone esta feature) y su entrada, un fundido corto. Ya no están en `web/src/incidencias/compartido/fila.css`, que sigue llevando la caja escondida y su aspecto.

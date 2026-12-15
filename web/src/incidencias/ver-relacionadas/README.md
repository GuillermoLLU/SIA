# ver-relacionadas (web)

La pestaña Relacionadas de la pantalla de trabajo de una issue:

- **Familia:** el grafo de la relación padre-hijas, para ver la recurrencia. La padre, remarcada con borde grueso y la etiqueta «Padre», arriba; sus hijas cuelgan de ella, cada una con su origen (Remedy o SIA). La issue que se trata lleva una segunda marca, sea padre o hija: fondo y barra de acento y la etiqueta «La que tratas». Cada nodo enseña su código, su estado y su centro; una padre que ya no está en la foto, «Fuera de la foto» y una raya por centro. Sin relaciones, dice que no está relacionada con ninguna. Si la issue es tuya y nueva (sin familia y sin notas del método), la pestaña solo enseña, centrado, el botón «Buscar recurrencia»: lo demás de la pestaña se pinta escondido. Si es tuya, en cada relación de SIA que puedes quitar (si tratas la padre, las de todas sus hijas de SIA; si tratas una hija, la suya), el botón Quitar. Las de Remedy no se quitan.
- **Del mismo centro:** cuántas hay y una fila por cada otra issue abierta del mismo centro, con su criticidad, su centro, su origen (SGA o SISU), la marca de traspasada con quién, cuándo y por qué, cuánto hace que entró y su texto. Sin ninguna, lo dice.
- **Parecidas:** el hueco de las incidencias de otros centros con el mismo problema y cómo se resolvieron, aún por conectar.

Lo que hacen «Buscar recurrencia» y Quitar es de [buscar-recurrencia](../buscar-recurrencia/) (que abre [abrir-las-acciones](../abrir-las-acciones/) por su `data-act="recurrence"`) y de [quitar-relacion](../quitar-relacion/); esta feature solo pinta sus botones, con su issue (y, en Quitar, su hija) en sus `data-*`.

## Cómo se invoca

`crearRelacionadas(raiz)` devuelve `{ html(issue, delMismoCentro, familia, mia, nueva, ahora), repintar(id, familia) }`. La composición (`web/src/main.js`) la crea al montar la mesa, en su raíz:

- `html`: el contenido de la pestaña. Se lo pasa a [abrir-la-issue](../abrir-la-issue/), que lo llama al abrir una issue con las del mismo centro, la familia y si es nueva, que le da el bridge, y con si es tuya, y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta lo que devuelve dentro del panel de la pestaña. Las pestañas, con cuántas hay del mismo centro, y su panel son de la pantalla de trabajo.
- `repintar`: vuelve a pintar solo la familia de la issue `id`, como tuya y ya sin «Buscar recurrencia», y deja a la vista lo demás de la pestaña, con la familia que da el bridge al quitar, al crear un grupo o al dejar que no hay recurrencia; la composición se lo pasa a quitar-relacion y a buscar-recurrencia. Si en la raíz no está la familia de esa issue (se ha abierto otra o se ha vuelto al panel), no toca nada.

Abrir una del mismo centro al pulsar su fila lo hace [abrir-la-issue](../abrir-la-issue/), como en las columnas de la mesa (por su `data-id`); los nodos de la familia no llevan `data-id` y no abren nada. La caja de la marca de traspasada la coloca [ver-el-traspaso](../ver-el-traspaso/), que la composición monta en la raíz de la mesa y lo hace con todas las de la raíz.

## De qué depende

- El bridge, por la mesa: las del mismo centro, la familia y si es nueva vienen al abrir la issue (`GET /api/issues/:id`, [ver-issue](../../../../server/incidencias/ver-issue/)).
- Compartido de incidencias ([compartido](../compartido/)): los nombres de los estados (`constantes.js`, `ESTADO`), cuánto hace (`ayudantes-fechas.js`), la criticidad, el origen y la marca de traspasada de una fila (`ayudantes-piezas.js`) y los estilos de la lista y la fila (`fila.css`), de la línea de una issue (`linea.css`), de su código (`codigo.css`), de los subtítulos (`subtitulo.css`) y del vacío (`vacio.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado, para repintar) y `ayudantes-marcas.js` (`conMarca`); y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de dos issues tuyas del mismo centro, una con dos hijas en Remedy, en el workspace del bridge.

La fila de una issue del mismo centro, con cuánto hace que entró (`ayudantes-fila.js`), la pinta igual [ver-en-curso](../ver-en-curso/), que lleva su copia.

La lógica pura (`ayudantes-reglas.js`: el estado y el centro de un nodo y si se puede quitar una relación) lleva unitarias y mutantes; la de las fechas, en el compartido; lo que pinta (`ayudantes-familia.js`, `ayudantes-contenido.js`, `ayudantes-arbol.js`, `ayudantes-hija.js`, `ayudantes-nodo.js` y `ayudantes-fila.js`), unitarias, y repintar, con la familia de una issue de la raíz (`ayudantes-dom.js`), unitarias con el DOM simulado.

Las pruebas encuentran la familia, el grafo y su vacío por su marca `data-marca` (`familia`, `arbol`, `sin-familia`), lo demás de la pestaña por la suya (`resto-de-relacionadas`), cada nodo por su `data-nodo`, su papel (`data-papel`: `padre` o `hija`) y la marca de la que se trata (`data-actual`), «Buscar recurrencia» por su marca (`buscar-recurrencia`) o su `data-act` y Quitar por `data-quitar-relacion`, las del mismo centro por su marca (`del-mismo-centro`) y sus filas por su `data-id`, y la pestaña por su `data-wtab` y su `data-wpanel`. El e2e no mira textos.

## Estilos

`ver-relacionadas.css`: el grafo (la padre, las hijas colgando con sus líneas, la marca de la que se trata, las etiquetas y Quitar), el botón «Buscar recurrencia» centrado, lo demás de la pestaña sin caja propia, la etiqueta de «Por conectar» y el aviso de las parecidas. Los subtítulos (`.iss-sub` y `.iss-low`), la línea de la fila con sus piezas, la letra del código y el vacío vienen del compartido de incidencias (`compartido/subtitulo.css`, `compartido/linea.css`, `compartido/codigo.css` y `compartido/vacio.css`).

# ver-relacionadas (web)

La pestaña Relacionadas de la pantalla de trabajo de una issue: la familia de la incidencia en un grafo, para ver la recurrencia.

- **Nueva y tuya** (sin familia ni notas del método): la pestaña solo enseña el botón «Buscar recurrencia», centrado en horizontal y en vertical.
- **Con familia:** la padre, remarcada con borde grueso y la etiqueta «Padre», arriba; sus hijas cuelgan de ella en una fila (si no caben, siguen debajo), cada una con su origen (Remedy o SIA). La issue que se trata lleva una segunda marca, sea padre o hija: fondo y barra de acento y la etiqueta «La que tratas». Cada nodo enseña su código, su estado y su centro; una padre que ya no está en la foto, «Fuera de la foto» y una raya por centro. Si la issue es tuya, debajo de cada relación de SIA que puedes quitar (si tratas la padre, las de todas sus hijas de SIA; si tratas una hija, la suya) va el botón Quitar. Las de Remedy no se quitan. Si el grupo tiene antecedentes, salen en una rama aparte junto al grafo, con línea discontinua: cada uno con la etiqueta «Antecedente», su estado y su centro.
- **Sola con antecedentes** (sin familia, pero con antecedentes anotados): ella como raíz, sin la marca de padre, y su rama de antecedentes.
- **Sin familia** y sin el botón (no es tuya o ya no es nueva): dice que no está relacionada con ninguna.

Lo que hacen «Buscar recurrencia» y Quitar es de [buscar-recurrencia](../buscar-recurrencia/) (que abre [abrir-las-acciones](../abrir-las-acciones/) por su `data-act="recurrence"`) y de [quitar-relacion](../quitar-relacion/); esta feature solo pinta sus botones, con su issue (y, en Quitar, su hija) en sus `data-*`.

## Cómo se invoca

`crearRelacionadas(raiz)` devuelve `{ html(issue, familia, mia, nueva), repintar(id, familia) }`. La composición (`web/src/main.js`) la crea al montar la mesa, en su raíz:

- `html`: el contenido de la pestaña. Se lo pasa a [abrir-la-issue](../abrir-la-issue/), que lo llama al abrir una issue con la familia y si es nueva, que le da el bridge, y con si es tuya, y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta lo que devuelve dentro del panel de la pestaña. Las pestañas y su panel son de la pantalla de trabajo.
- `repintar`: vuelve a pintar la familia de la issue `id`, como tuya y ya sin «Buscar recurrencia», con la familia que da el bridge al quitar, al crear un grupo o al dejar que no hay recurrencia; la composición se lo pasa a quitar-relacion y a buscar-recurrencia. Si en la raíz no está la familia de esa issue (se ha abierto otra o se ha vuelto al panel), no toca nada.

Los nodos de la familia no llevan `data-id` y no abren nada al pulsarlos.

## De qué depende

- El bridge, por la mesa: la familia y si es nueva vienen al abrir la issue (`GET /api/issues/:id`, [ver-issue](../../../../server/incidencias/ver-issue/)).
- Compartido de incidencias ([compartido](../compartido/)): los nombres de los estados (`constantes.js`, `ESTADO`) y los estilos de la letra de un código (`codigo.css`), de los subtítulos (`subtitulo.css`) y del vacío (`vacio.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado, para repintar) y `ayudantes-marcas.js` (`conMarca`); y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una issue tuya con dos hijas en Remedy en el workspace del bridge.

La lógica pura (`ayudantes-reglas.js`: el estado y el centro de un nodo, el papel de la raíz y si se puede quitar una relación) lleva unitarias y mutantes; lo que pinta (`ayudantes-familia.js`, `ayudantes-contenido.js`, `ayudantes-arbol.js`, `ayudantes-tronco.js`, `ayudantes-antecedentes.js`, `ayudantes-hija.js` y `ayudantes-nodo.js`), unitarias, y repintar, unitarias con el DOM simulado.

Las pruebas encuentran la familia, el grafo, sus antecedentes y su vacío por su marca `data-marca` (`familia`, `arbol`, `antecedentes`, `sin-familia`), cada nodo por su `data-nodo`, su papel (`data-papel`: `padre`, `sola`, `hija` o `antecedente`) y la marca de la que se trata (`data-actual`), «Buscar recurrencia» por su marca (`buscar-recurrencia`) o su `data-act`, Quitar por `data-quitar-relacion` y la pestaña por su `data-wtab` y su `data-wpanel`. El e2e no mira textos.

## Estilos

`ver-relacionadas.css`: la familia, que con solo el botón ocupa todo el panel para centrarlo (`.is-solo`); el grafo (la padre arriba, las hijas en fila con sus líneas, la marca de la que se trata, las etiquetas, Quitar debajo de su hija y la rama discontinua de los antecedentes) y el botón «Buscar recurrencia». Los subtítulos (`.iss-sub`), la letra del código y el vacío vienen del compartido de incidencias (`compartido/subtitulo.css`, `compartido/codigo.css` y `compartido/vacio.css`).

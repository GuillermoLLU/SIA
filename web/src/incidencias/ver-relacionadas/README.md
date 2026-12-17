# ver-relacionadas (web)

La pestaña Relaciones de la pantalla de trabajo de una issue: la familia de la incidencia en un grafo, para ver la recurrencia, y el sitio donde se busca y se añade.

- **Sin familia y tuya:** la pestaña solo enseña una caja con un +, grande, difuminada y centrada en horizontal y en vertical, que se resalta al pasar por encima. Abre la búsqueda de relaciones.
- **Con familia:** la padre, remarcada con borde grueso y la etiqueta «Padre», arriba; sus hijas cuelgan de ella en una fila (si no caben, siguen debajo), sin etiqueta de origen. La issue que se trata lleva una segunda marca, sea padre o hija: fondo y barra de acento, sin etiqueta. Cada nodo enseña su código, su estado y su centro; una padre que ya no está en la foto, «Fuera de la foto» y una raya por centro. Los antecedentes del grupo salen en una rama aparte junto al grafo, con línea discontinua: cada uno con la etiqueta «Antecedente», su estado y su centro.
- **Con familia y tuya:** al final de la fila de hijas va una caja + para añadir más hijas (si aún no tiene ninguna, como la sola con antecedentes, busca relaciones), y en la rama de antecedentes otra caja + para añadir antecedentes, aunque no haya ninguno. Al pasar el ratón por cada relación de SIA que puedes quitar (si tratas la padre, las de todas sus hijas de SIA; si tratas una hija, la suya) sale en su nodo un icono de quitar enlace (dos eslabones separados), que pide confirmación antes de quitarla; un doble clic en el icono no abre la hija. Las de Remedy no se quitan. Todos los nodos y las cajas + del grafo miden lo mismo (220 × 96 px).
- **Abrir otra:** doble clic en otro nodo de la familia (padre, hija o antecedente) que esté en la foto abre esa incidencia en su pantalla de trabajo, una sola vez aunque se repita mientras se abre; si no se puede abrir, avisa en rojo con su motivo. La que se trata y las que están fuera de la foto no se abren.
- **Sola con antecedentes** (sin hijas, pero con antecedentes anotados): ella como raíz, sin la marca de padre, y su rama de antecedentes.
- **Sin familia y sin ser tuya:** dice que no está relacionada con ninguna.
- **La búsqueda, dentro de la pestaña:** los asistentes se pintan en el hueco de la pestaña, en lugar del grafo, sin ventana; al cancelar o terminar, vuelve el grafo, ya con lo nuevo. El hueco ocupa el alto de la pestaña, sin que la pestaña se desplace, para que el asistente desplace solo su lista; y deja sitio abajo a la barra de navegación.

Lo que hacen las cajas + y el icono de quitar enlace es de otras features, que abre [abrir-las-acciones](../abrir-las-acciones/) por su `data-act`: buscar relaciones, de [buscar-recurrencia](../buscar-recurrencia/) (`recurrence`); añadir hijas, de [anadir-al-grupo](../anadir-al-grupo/) (`recurrence-add`); y añadir antecedentes, del mismo asistente abierto en su paso de antecedentes (`recurrence-add-background`). El icono de quitar enlace es de [quitar-relacion](../quitar-relacion/). Esta feature solo pinta sus botones, con su issue (y, en el icono de quitar enlace, su hija) en sus `data-*`.

## Cómo se invoca

`crearRelacionadas(raiz, { abrir, avisarDelFallo })` devuelve `{ html(issue, familia, mia), repintar(id, familia), abrirHueco(id), cerrarHueco(id) }`. La composición (`web/src/main.js`) la crea al montar la mesa, en su raíz:

- `html`: el contenido de la pestaña: el de la familia y, escondido, el hueco de la búsqueda. Se lo pasa a [abrir-la-issue](../abrir-la-issue/), que lo llama al abrir una issue con la familia que le da el bridge y con si es tuya, y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta lo que devuelve dentro del panel de la pestaña. Las pestañas y su panel son de la pantalla de trabajo.
- `abrir(id)`: abrir la incidencia del nodo con doble clic; la composición le pasa el `abrir` de [abrir-la-issue](../abrir-la-issue/).
- `avisarDelFallo(mensaje)`: el aviso en rojo si no se puede abrir.
- `repintar`: vuelve a pintar la familia de la issue `id`, como tuya, con la familia que da el bridge al quitar, al crear un grupo, al añadir o al dejar que no hay recurrencia; solo cambia su contenido, así que una búsqueda abierta en el hueco sigue. La composición se lo pasa a quitar-relacion, buscar-recurrencia y anadir-al-grupo. Si en la raíz no está la familia de esa issue (se ha abierto otra o se ha vuelto al panel), no toca nada.
- `abrirHueco(id)`: esconde la familia de la issue `id` y da su hueco, donde se pinta la búsqueda; `null` si la familia de esa issue no está en la raíz. `cerrarHueco(id)` lo vacía, lo esconde y vuelve a enseñar la familia. La composición se los pasa a buscar-recurrencia y a anadir-al-grupo.

Los nodos de la familia no llevan `data-id` y un clic no abre nada; los que se pueden abrir llevan `data-abrir` con su código, y el doble clic sobre ellos se escucha en la raíz (`ayudantes-abrir.js`).

## De qué depende

- El bridge, por la mesa: la familia viene al abrir la issue (`GET /api/issues/:id`, [ver-issue](../../../../server/incidencias/ver-issue/)).
- Compartido de incidencias ([compartido](../compartido/)): los nombres de los estados (`constantes.js`, `ESTADO`) y los estilos de la letra de un código (`codigo.css`), de los subtítulos (`subtitulo.css`) y del vacío (`vacio.css`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado, para repintar y el hueco) y `ayudantes-marcas.js` (`conMarca`); y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una issue tuya con dos hijas en Remedy, una de ellas también en la foto, en el workspace del bridge.

La lógica pura (`ayudantes-reglas.js`: el estado y el centro de un nodo, el papel de la raíz, si se puede quitar una relación, si un nodo se puede abrir, si va sola con la caja + grande, si hay fila de hijas y rama de antecedentes, y qué abre la caja + de las hijas) lleva unitarias y mutantes; abrir con doble clic, unitarias con el DOM simulado y el e2e; lo que pinta (`ayudantes-familia.js`, `ayudantes-contenido.js`, `ayudantes-arbol.js`, `ayudantes-tronco.js`, `ayudantes-antecedentes.js`, `ayudantes-hija.js`, `ayudantes-mas.js` y `ayudantes-nodo.js`), unitarias, y repintar y el hueco (`ayudantes-hueco.js`), unitarias con el DOM simulado.

Las pruebas encuentran la familia, su contenido, el hueco, el grafo, sus antecedentes y su vacío por su marca `data-marca` (`familia`, `contenido-de-la-familia`, `hueco-de-busqueda`, `arbol`, `antecedentes`, `sin-familia`), cada nodo por su `data-nodo`, su papel (`data-papel`: `padre`, `sola`, `hija` o `antecedente`) y la marca de la que se trata (`data-actual`), las cajas + por su marca (`buscar-relaciones`, `anadir-hijas`, `anadir-antecedentes`) o su `data-act`, el icono de quitar enlace por `data-quitar-relacion`, los nodos que se abren por `data-abrir` y la pestaña por su `data-wtab` y su `data-wpanel`. El e2e no mira textos.

## Estilos

`ver-relacionadas.css`: la familia, que ocupa todo el panel, con su contenido (centrado si solo lleva la caja +, `.is-solo`) y el hueco de la búsqueda (del alto de la pestaña, con sitio abajo para la barra de navegación); el grafo (la padre arriba, las hijas en fila con sus líneas, la marca de la que se trata, las etiquetas, el mismo tamaño para todos los nodos y cajas, el icono de quitar enlace que sale al pasar por el nodo, la mano y el borde de los nodos que se abren con doble clic y la rama discontinua de los antecedentes) y las cajas + (`.iss-plus`: difuminadas y con borde discontinuo, resaltadas al pasar por encima o con el foco; grande con `.is-big`). Los subtítulos (`.iss-sub`), la letra del código y el vacío vienen del compartido de incidencias (`compartido/subtitulo.css`, `compartido/codigo.css` y `compartido/vacio.css`).

# ver-relaciones (web)

La pestaña Relaciones de la pantalla de trabajo de una issue, la última: cómo van los dos pasos del método que la relacionan con otras, la recurrencia y los antecedentes. Solo informa; todo se hace con «Buscar relaciones» ([buscar-relaciones](../buscar-relaciones/)).

- **Recurrencia:** lo que tiene en Remedy (es recurrencia de una padre, es la padre de sus hijas o sin relacionar) y, si es de un grupo, el grupo como un árbol: la padre arriba y sus hijas debajo, cada una con su papel, su número, su criticidad, su centro y su módulo, su estado y su texto; la de ahora, resaltada; las resueltas o cerradas, marcadas como antecedentes; las que no están en la foto, solo con su número. Pulsar una la abre. Debajo, las enlazadas que trae una foto del CSV, si las trae, y si la recurrencia está anotada, con cuántas abiertas hay por los filtros del método (su centro, su módulo y su origen, SGA o SISU) sin relacionar con esta.
- **Antecedentes:** después de la recurrencia. Anotados, su nota; si no, los que ya tiene su grupo (resueltas o cerradas), que se registrarán, o que su grupo no tiene ninguno.
- **El pie:** en una issue de tu mesa, «Buscar relaciones» en el paso que toca (los antecedentes si la recurrencia está hecha y ellos no; si no, la recurrencia) y lo que falta; en otra, por qué no se relaciona.
- **La pestaña** lleva cuántas abiertas hay sin relacionar por los filtros del método.

Sustituye a la pestaña Relacionadas de antes (las del mismo centro): las del mismo problema se buscan ahora con los filtros del método en «Buscar relaciones».

## Cómo se invoca

`relacionesHtml(issue, relations)` devuelve el contenido de la pestaña y `abiertasSinRelacionar(relations)`, el número de la pestaña; `relations` es lo que trae el bridge al abrir la issue (`GET /api/issues/:id`, [ver-issue](../../../../server/incidencias/ver-issue/)). La composición (`web/src/main.js`) se las pasa a [abrir-la-issue](../abrir-la-issue/), que las llama al abrir una issue, y la pantalla de trabajo ([pantalla-de-trabajo](../pantalla-de-trabajo/)) pinta lo que devuelven en la pestaña y en su nombre. No usa el bridge ni escucha nada: abrir una del grupo lo hace abrir-la-issue por su `data-id`, y el botón «Buscar relaciones» (`data-rel-open`, con su paso en `data-step`) lo atiende buscar-relaciones.

## De qué depende

- Compartido de incidencias ([compartido](../compartido/)): cuándo (`ayudantes-fechas.js`), la criticidad y el estado en español (`constantes.js`), el número de una incidencia (`codigo.css`) y los subtítulos (`subtitulo.css`).
- Compartido global: `ui/html.js` (`esc`).

La lógica pura (`ayudantes-reglas.js`: cuántas sin relacionar, lo que dicen los filtros, el paso que toca, el pie y las enlazadas) y lo que pinta (`ayudantes-vista.js`) llevan unitarias y mutantes. Las pruebas encuentran lo que tiene en Remedy, el grupo, cada nodo, las enlazadas, los antecedentes del grupo y el botón por su marca `data-marca` (`familia`, `grupo`, `nodo`, `enlazadas`, `antecedentes-del-grupo`, `buscar-relaciones`).

## Estilos

`ver-relaciones.css`: el árbol del grupo (la padre, sus hijas unidas con líneas, la de ahora resaltada, las hechas apagadas y las que no están en la foto con borde de puntos), las enlazadas, los antecedentes del grupo y el pie.

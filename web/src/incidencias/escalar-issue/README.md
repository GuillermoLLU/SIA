# escalar-issue (web)

Escalar una issue desde su pantalla de trabajo, o unirla a un ticket ya escalado, en una ventana con un paso a la vista. Arriba, los pasos del escalado: los ya alcanzados se pueden pulsar; los demás no. Abajo, «Atrás» y «Siguiente» dicen a qué paso llevan, e Intro en un paso es como «Siguiente». Una issue Resuelta se escala por la causa raíz.

Al abrirla, el bridge dice qué notas del método hay en Remedy y cuáles faltan. Si falta alguna, sale el aviso «Aún no se puede escalar» con lo que hay, lo que falta y «Completar con ayuda de la IA» (de momento cierra y solo lo avisa). Si no, sale el asistente. Con borrador, se retoma en el paso en el que se quedó si los de antes siguen completos; sin él, empieza buscando un momento escalados del mismo problema.

Los pasos:

1. Coincidencias: los escalados abiertos del mismo centro (o del mismo módulo, en SISU), cada uno con «Ver detalle», y un buscador de tickets por su clave (Jira `PROYECTO-número` o `INC` de Remedy; «tec: sisupac-1» se guarda como `SISUPAC-1`, y con varias claves o ninguna lo dice). Elegir uno (pulsarlo otra vez lo deja) lleva a unir; si no, a un nuevo escalado. Si el elegido no está entre las coincidencias, pregunta si es el mismo problema.
2. A quién se escala: los equipos de desarrollo, los de IOP y el resto, y «Fuera del mapa» con su nombre escrito.
3. El motivo: parte del análisis de Remedy, con su marca, que pasa a «Restaurar» en cuanto se cambia. Los archivos se pegan, se sueltan sobre el paso o se eligen: las imágenes que de verdad se ven entran en el texto como fichas [imagenN] donde está el cursor (se arrastran para moverlas y desde la lista se copian), y lo demás se lista con su peso. Quitar una imagen la quita del texto. Al retomar un borrador, la numeración sigue la mayor que ya trae el motivo.
4. Lo que pide el destino: a desarrollo, la prioridad del Jira (la de su criticidad, marcada; si se cambia, pregunta) y lo mínimo que debe llevar; al resto, qué se ha enviado y por dónde, con el asunto para copiar.
5. El borrador del escalado: pasa por sus fases (de momento, un simulacro) y deja el ticket tal como saldría, con «Crear escalado».
6. Al unir, el comentario para el ticket elegido, que se añade al escalado y a Remedy.

No se sale de un paso sin lo obligatorio: el campo o la lista parpadea y dice qué falta. Un motivo o una evidencia muy breves preguntan antes de seguir. El motivo y el comentario llevan su barra con cuánto cuentan. Lo escrito se guarda solo en el borrador un momento después de dejar de teclear, al cambiar de paso y, lo pendiente, al cerrar; los archivos no se guardan. El pie dice cuándo se guardó o por qué no.

«Crear escalado» (o, al unir, «Actualizar escalado») lo manda una sola vez aunque se pulse varias: si el bridge lo acepta, pasa las fases de cierre y queda el resultado con «Cerrar»; si no, vuelve el borrador con su motivo. Al cerrar tras escalar, la mesa vuelve con lo nuevo y después avisa «Escalada a» su destino (con «por la causa raíz» si estaba resuelta) o «Unida a» su ticket, y que aún no sale hacia Remedy. Si la ventana se cierra mientras se comprueba una imagen, esa imagen no entra y se suelta.

## Cómo se invoca

`crearEscalador(raiz, { api, dialogos, avisar, alEscalar })` devuelve `{ abrir(issue, enlace, alCerrar), cerrar(), soltar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearEscalador`, con el cliente del bridge; la mesa le pasa sus diálogos y su aviso y, en `alEscalar`, cómo volver con lo nuevo cerrando la ventana, que espera antes de avisar. La abre [abrir-las-acciones](../abrir-las-acciones/) al elegir «Escalar», con la issue abierta y un Escape que, con la lista de un selector abierta, la cierra y, si no, cierra la ventana. `abrir` pinta la ventana en `raiz` (con Escape, `alCerrar`; con el detalle de un ticket abierto, Escape lo cierra) y termina cuando está lista o, si se cierra antes (por ejemplo, mientras busca escalados), en ese momento, así que la mesa puede volver a abrirla; `cerrar` guarda lo pendiente, para lo que esté en marcha y suelta las imágenes, y `soltar` quita además la línea de arrastre de la página.

## De qué depende

- El bridge: `GET /api/issues/:id/escalate` ([abrir-escalar](../../../../server/incidencias/abrir-escalar/)), `PUT /api/issues/:id/escalate/draft` ([guardar-borrador-de-escalar](../../../../server/incidencias/guardar-borrador-de-escalar/)) y `POST /api/issues/:id/escalate` ([escalar-issue](../../../../server/incidencias/escalar-issue/)), por el cliente que le pasa la app.
- El catálogo de destinos y los tickets abiertos son de prueba, en `constantes-catalogo.js`, hasta conectar Jira.
- Del navegador: `Image` (para comprobar que una imagen se ve), `URL.createObjectURL`, la selección y los rangos del texto (`caretPositionFromPoint` o `caretRangeFromPoint`), `CSS.escape` y `navigator.clipboard`.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`), los campos de la ventana (`ayudantes-ventana.js`) los estilos del formulario de las ventanas y la frase de los diálogos (`ventana.css`) y la entrada de lo que aparece (`aparecer.css`).
- Compartido global: `ui/html.js` (`esc`), `ui/loader.js` (`loaderHtml` y `phasesHtml`), `ui/wizard.js` (los pasos, el parpadeo de lo que falta, los fundidos y las fases) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red), `constantes-dialogo.js` (el hueco de los diálogos) en las unitarias; `ayudantes-marcas.js` (`conMarca`) en las unitarias y en el e2e; `ui/api.js` (`createApi`), `ui/dialog.js` (`createDialogs`) y `ui/constantes-dialogo.js` (`PAUSA_ENTRE_DIALOGOS_MS`, el reposo entre dos diálogos seguidos) también solo en ellas; y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js` y sus constantes) en el e2e, que deja la foto con la issue en el workspace del bridge.

El editor de fichas, su arrastre, la calidad de lo escrito, el aviso de lo que falta en Remedy, el aviso de error de la ventana (`mostrarError`, que con un texto ausente lo deja vacío) y sus estilos los usa también [resolver-issue](../resolver-issue/): cada uno lleva su copia.

Las pruebas encuentran cada pieza por su marca `data-marca`, con el nombre de lo que es (`ventana-de-escalar`, `barra-de-pasos`, `coincidencias`, `ficha`, `resultado`…), que pone el HTML de la feature; el aviso de lo que falta lleva la suya, `aviso-de-lo-que-falta`, desde `ui/wizard.js`. El e2e no mira textos: mira marcas, pasos y lo que se envía al bridge.

En las unitarias, el DOM simulado no dibuja, no mide ni decodifica: las pruebas dan la posición del cursor y las cajas, y sustituyen `Image`, `FormData`, el portapapeles y las direcciones de los archivos por los suyos. El e2e lo hace con el navegador de verdad.

## Estilos

`escalar-issue.css`: la ventana, los pasos, las coincidencias y su detalle, los destinos, el editor del motivo con sus fichas y su barra, la lista de archivos, lo que pide el destino, el borrador del ticket, las fases, el resultado y el aviso de lo que falta. El fondo de la ventana (`.iss-modal`) es copia de `web/src/issues/issues.css` y va en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, mandan los suyos y una copia no la pisa. Las del formulario (`.iss-act-form`, `.iss-act-err` y `.iss-field`) y la frase de los diálogos (`.iss-dlg-p`) vienen del compartido de incidencias (`compartido/ventana.css`), y la entrada de la ventana (`iss-show`), de su `compartido/aparecer.css`.

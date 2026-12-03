# resolver-issue (web)

Resolver una issue desde su pantalla de trabajo, en una ventana con cinco pasos y uno solo a la vista: la nota interna de resolución, las tres preguntas del mensaje al centro (qué ha ocurrido, cómo se ha resuelto y qué se hará para que no se repita) y el informe. Arriba, los pasos: los ya alcanzados se pueden pulsar para volver o, si todo sigue completo, avanzar; los demás no. Abajo, «Atrás» y «Siguiente» dicen a qué paso llevan, e Intro en un paso es como «Siguiente».

Al abrirla, el bridge dice lo que el técnico ya escribió en las notas de Remedy y lo que falta. Si faltan notas del método, sale el aviso con lo que hay, lo que falta y «Completar con ayuda de la IA» (de momento, solo lo avisa). Si no, sale el asistente: la nota de resolución de Remedy, si la hay, como punto de partida con su marca, que pasa a «Restaurar» en cuanto se cambia; «¿Qué ha ocurrido?» parte del último diagnóstico y «¿Cómo se ha resuelto?», de la última resolución. Con borrador, se retoma en el paso en el que se quedó si los de antes siguen completos (nunca en el informe), con su categoría y sus imágenes.

No se sale de un paso sin lo obligatorio: el campo vacío o solo con espacios parpadea y dice qué falta. Una respuesta muy breve pregunta antes de seguir. Cada texto lleva su barra con cuánto cuenta. Lo escrito se guarda solo en el borrador un momento después de dejar de teclear, al cambiar de paso y, lo pendiente, al cerrar; el pie dice cuándo se guardó o por qué no (por ejemplo, un texto de más de 20.000 caracteres).

Las imágenes se pegan, se sueltan sobre el paso o se eligen, hasta 10 de hasta 15 MB cada una; si en lo elegido va algo que no es imagen o se pasa, se rechaza entero con su motivo. Cada una se guarda en el borrador en cuanto llega (el bridge mira que de verdad lo sea) y, si no se puede, dice cuál y por qué y entra en el texto como una ficha [imagenN] donde está el cursor, que se arrastra para moverla; las miniaturas del muelle se arrastran al texto para copiarla. Quitar una la quita de todos los textos.

En el informe se eligen el idioma del mensaje al centro y la categoría de cierre, obligatoria, en un desplegable con búsqueda (sin tildes ni mayúsculas) con las que manda el bridge; escribir en el buscador deshace la elección hasta elegir otra. Se pueden añadir otros archivos (de momento solo se listan). «Generar informe» pasa por las fases de la IA (de momento, un simulacro) y deja el borrador del mensaje, retocable solo como texto, con «Volver al texto de la IA» y «Descargar PDF», que abre una ventana de impresión. Con el borrador vacío o solo con espacios no se resuelve: dice que falta el mensaje al centro. «Resolver incidencia» lo manda una sola vez aunque se pulse varias: si el bridge lo acepta, pasa las fases de cierre y la ventana se va; si no, vuelve el borrador con su motivo. Salir del informe mientras se genera lo para.

## Cómo se invoca

`crearResolver(raiz, { api, dialogos, avisar, alResolver })` devuelve `{ abrir(id, enlace, alCerrar), cerrar(), soltar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearResolver`, con el cliente del bridge; la mesa le pasa sus diálogos y su aviso y, en `alResolver`, se pone al día. `abrir` pinta la ventana en `raiz` (con Escape, `alCerrar`), `cerrar` guarda lo pendiente y para lo que esté en marcha, y `soltar` quita además lo que pone en la página (la línea de arrastre y el filtro que impide que el navegador abra lo que se suelta fuera).

## De qué depende

- El bridge: `GET /api/issues/:id/resolve` ([abrir-resolver](../../../../server/incidencias/abrir-resolver/)), `PUT /api/issues/:id/draft` ([guardar-borrador-de-resolver](../../../../server/incidencias/guardar-borrador-de-resolver/)), `PUT /api/issues/:id/draft/file` ([adjuntar-imagen](../../../../server/incidencias/adjuntar-imagen/)), `GET` y `DELETE /api/issues/:id/draft/file/:n` ([ver-imagen](../../../../server/incidencias/ver-imagen/) y [quitar-imagen](../../../../server/incidencias/quitar-imagen/)) y `POST /api/issues/:id/resolve` ([resolver-issue](../../../../server/incidencias/resolver-issue/)), por el cliente que le pasa la app.
- Del navegador: `FileReader`, `FormData`, `URL.createObjectURL`, la selección y los rangos del texto (`caretPositionFromPoint` o `caretRangeFromPoint`) y `window.open` para el PDF.
- Compartido global: `ui/html.js` (`esc`), `ui/loader.js` (`loaderHtml`), `ui/wizard.js` (los pasos, el parpadeo de lo que falta, los fundidos y las fases), `ui/dialog.js` (`onEscape`) y `ui/picker.js` (`pickClick`, para la lista de categorías, que atiende ella misma).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red), `ayudantes-marcas.js` (`conMarca`) y `constantes-dialogo.js` (el hueco de los diálogos) en las unitarias; `ui/api.js` (`createApi`) y `ui/dialog.js` (`createDialogs`) también solo en ellas; y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js` y sus constantes) en el e2e, que deja la foto con la issue en el workspace del bridge.

El editor de fichas, su arrastre, la calidad de lo escrito, el aviso de lo que falta en Remedy y sus estilos los usa también Escalar, que aún es `web/src/issues`: cada uno lleva su copia. La mesa solo atiende el arrastre de fichas de Escalar.

En las unitarias, el DOM simulado no dibuja ni mide: las pruebas dan la posición del cursor y las cajas, y sustituyen `FileReader`, `FormData` y la imagen vacía por los suyos. El e2e lo hace con el navegador de verdad.

## Estilos

`resolver-issue.css`: la ventana, los pasos, los editores con sus fichas y su barra, el muelle de imágenes, el panel de preparar el informe con la categoría, las fases y el borrador del informe, y el aviso de lo que falta. Algunas reglas de la ventana y del formulario son las mismas que la mesa usa para sus otras ventanas y siguen además en `web/src/issues/issues.css`.

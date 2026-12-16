# anadir-al-grupo (web)

El asistente para añadir más incidencias y antecedentes al grupo de una incidencia tuya que ya está en uno, sea la padre o una hija. Se abre con el botón «Buscar recurrencia» que pinta [ver-relacionadas](../ver-relacionadas/) debajo del grafo (`data-act="recurrence-add"`), como las demás ventanas de acciones.

Es una sola ventana con el estilo de Resolver: arriba, el título del paso y la serie de pasos «Vincular a un grupo», ya hecho con ✓ porque la issue ya está en un grupo, «Añadir al grupo» y «Buscar antecedentes». Se abre en el paso 2. Al cambiar de paso solo cambia su contenido, que ocupa siempre el mismo alto. Al abrirse pide las candidatas al bridge y, mientras tanto, enseña el logo de SIA latiendo; si no llegan, lo quita y dice por qué. Los dos pasos se pintan una vez y se enseña el de turno, así que al volver se conserva lo marcado.

1. **Añadir al grupo:** las abiertas sin familia del mismo módulo, para marcar las del mismo problema. «Añadir al grupo» las cuelga de la padre del grupo (pasan a quien tiene la padre, con sus notas del método), vuelve a pintar la familia y pone al día Seguimiento, avisa de cuántas y en qué mesa, y pasa al paso 3, con el 2 hecho. «Seguir sin añadir» pasa al paso 3 sin guardar nada, y desde la serie se puede volver al 2.
2. **Buscar antecedentes:** las padres cerradas del mismo centro y módulo, para marcar las que sirven. «Terminar» guarda los marcados y deja su nota en todo el grupo, cierra, vuelve a pintar la familia con sus antecedentes y avisa.

Sin candidatas en un paso, lo dice, y sin sueltas no hay «Añadir al grupo». Lo que se guarda va a SIA; la ventana lo recuerda. Mientras va una petición, el logo late sobre el contenido, sus botones se apagan, no se repite aunque se pulse varias veces y no se cambia de paso; Cancelar sigue encendido. Si el bridge no lo deja, dice su motivo en la ventana y vuelve a encenderlos; escribir o marcar quita el aviso. Si la ventana se cierra mientras va (Cancelar, Escape o pulsar fuera, que los atiende [abrir-las-acciones](../abrir-las-acciones/)), se termina igual: lo hecho se queda hecho, no se pinta el paso siguiente y, si falla, avisa.

## Cómo se invoca

`crearAnadirAlGrupo(raiz, { api, logo, avisar, alCambiar })` devuelve `{ abrir(issue, alCerrar), cerrar() }`. La composición (`web/src/main.js`) la crea al montar la mesa, con el cliente del bridge, el logo de SIA (`logo`, el HTML del logo de la app) y su aviso, y se la da a [abrir-las-acciones](../abrir-las-acciones/) como el asistente `anadirAlGrupo`, que la abre con la issue abierta y su forma de cerrarla, y la cierra. Además le pasa:

- `alCambiar(id, familia)`: volver a pintar la familia de la issue ([ver-relacionadas](../ver-relacionadas/), `repintar`) y poner al día Seguimiento ([ver-seguimiento](../ver-seguimiento/)).

## De qué depende

- El bridge: las candidatas y el grupo (`GET /api/issues/:id/recurrence`, [buscar-recurrencia](../../../../server/incidencias/buscar-recurrencia/)), añadir al grupo (`POST …/recurrence/add`, [anadir-al-grupo](../../../../server/incidencias/anadir-al-grupo/)) y los antecedentes (`POST …/recurrence/background`, [anotar-antecedentes](../../../../server/incidencias/anotar-antecedentes/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`), los nombres de los estados y de las criticidades (`constantes.js`), el aviso de la ventana (`ayudantes-ventana.js`) y los estilos de la ventana y su formulario (`ventana.css`), de un código (`codigo.css`) y del vacío (`vacio.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una tuya hija en SIA de una padre, una suelta de su módulo y otra de otro, la tuya cogida (`cogidas`) y su relación (`SIA_E2E_ENLACES`).

El marco de la ventana, la serie de pasos, la lista de candidatas con su ficha y sus estilos son como los de [buscar-recurrencia](../buscar-recurrencia/), en su propia copia (con las clases `iss-grp-*`), porque solo los usan las dos.

La lógica pura (`ayudantes-reglas.js`: el estado de cada paso en la serie, el aviso de añadir y las hijas en texto) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; lo que pinta, unitarias de su texto; los pasos, no repetir, cerrar a medias, Escape y los fallos, unitarias con el DOM simulado; y el e2e añade de verdad una suelta al grupo con doble clic desde el botón de debajo del grafo.

Las pruebas encuentran la ventana, sus botones y sus partes por su marca `data-marca` (`ventana-de-anadir`, `titulo-del-paso`, `pasos-de-anadir`, `cuerpo-de-anadir`, `buscando`, `cargando`, `seguir-sin-anadir`, `anadir-al-grupo`, `terminar`, `candidatas`, `sin-candidatas`, `error-de-anadir`), el paso por el `data-paso` de `data-anadir-al-grupo`, el contenido de cada paso por su `data-cuerpo`, cada paso de la serie por su `data-estado` y los que se pulsan por su `data-ir-a-paso`, y cada candidata por su `data-candidata`. El e2e no mira textos.

## Estilos

`anadir-al-grupo.css`: el ancho de la ventana, la serie de pasos, el alto fijo del contenido, la ayuda de cada paso, el logo latiendo mientras busca o guarda, la lista de candidatas con la marcada resaltada y el aviso de lo que queda pendiente. El fondo, el formulario, sus campos y su aviso vienen del compartido de incidencias (`compartido/ventana.css`), y la forma del logo, de la clase global `lock-logo` (`style.css`).

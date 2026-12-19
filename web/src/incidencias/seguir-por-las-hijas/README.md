# seguir-por-las-hijas (web)

Al resolver la padre de un grupo, seguir por sus hijas sin salir de las issues.

- **Al resolver una issue** (lo avisa [resolver-issue](../resolver-issue/) con su id), cierra la ventana de Resolver y pide al bridge sus hijas por resolver. Si tiene alguna tuya y abierta, pregunta «Has resuelto la padre de un grupo, ¿quieres continuar por las hijas?», con las que se abrirán por orden y las que se saltan (no son tuyas o ya no están abiertas). Sin hijas que resolver, o si dice que no, vuelve a la mesa con lo nuevo, como siempre.
- **Si sigue**, abre la primera hija y su Resolver, vacío, como el de cualquier issue: sus notas del método son las suyas, y si le falta alguna, Resolver lo dice.
- **Al resolver cada hija**, abre la siguiente y su Resolver, sin preguntar otra vez ni pasar por la mesa. Tras la última, vuelve a la mesa con lo nuevo y avisa de que ha terminado con las hijas.
- **Dejarlo:** si se cierra el Resolver de una hija y se resuelve otra issue, esa se trata como una más (si es padre, vuelve a preguntar). Si el bridge no da las hijas o una hija no se abre, avisa con su motivo y vuelve a la mesa.

El orden y qué hijas se visitan lo decide el bridge ([hijas-por-resolver](../../../../server/incidencias/hijas-por-resolver/)): primero la de mayor criticidad y, a igual criticidad, la más antigua.

## Cómo se invoca

`crearSeguirPorLasHijas({ api, dialogos, avisar, cerrarVentana, abrirIssue, abrirResolver, alAcabar })` devuelve `{ alResolver(id) }`. La composición (`web/src/main.js`) la crea al montar la mesa y le da su `alResolver` a resolver-issue, que lo llama al resolver. Le pasa:

- `api`: el cliente del bridge de la app (`ui/api.js`).
- `dialogos`: los diálogos de la app (`ui/dialog.js`), para la pregunta.
- `avisar`: el aviso de la app.
- `cerrarVentana()`: cerrar la ventana de la acción ([abrir-las-acciones](../abrir-las-acciones/)).
- `abrirIssue(id)`: abrir la hija ([abrir-la-issue](../abrir-la-issue/), `abrir`).
- `abrirResolver()`: abrir Resolver de la issue abierta ([abrir-las-acciones](../abrir-las-acciones/), `elegir('resolve')`).
- `alAcabar()`: volver a la mesa con lo nuevo ([ver-la-mesa](../ver-la-mesa/), `volverConLoNuevo`).

## De qué depende

- El bridge: las hijas por resolver (`GET /api/issues/:id/children`, [hijas-por-resolver](../../../../server/incidencias/hijas-por-resolver/)), por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`).
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`) y `ui/pruebas/ayudantes-red.js` (el bridge falso por red), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) y `ayudantes-marcas.js` (`conMarca`), con la foto de una padre tuya con una hija tuya y otra de otro técnico, todas con las notas del método.

La lógica pura (`ayudantes-reglas.js`: si la issue resuelta es la hija que tocaba en la cadena) lleva unitarias y mutantes; lo que pinta (`ayudantes-vista.js`), unitarias; la cadena (preguntar, seguir, dejarlo y los fallos), unitarias con el bridge falso y los diálogos falsos; y el e2e resuelve de verdad la padre, sigue y comprueba que se abre la hija con su Resolver sin volver a la mesa.

Las pruebas encuentran la pregunta por su marca `data-marca` (`hijas-por-resolver`, `hijas-saltadas` y el botón `aceptar` del diálogo), Resolver por su `data-act-form` y la familia de la hija por su marca (`familia`) y su `data-issue`. El e2e no mira textos.

# dividir-issue (web)

Dividir una issue que trae dos problemas, desde «Otras acciones» de su pantalla de trabajo, solo si es tuya y no espera a un tercero. En una ventana grande, la original a la izquierda y la nueva a la derecha, cada una con su título (el mismo, para retocarlo) y con el centro y la criticidad de la original, iguales en las dos. Solo se reparte lo que dice el centro: la original lo trae entero, con el cursor al principio, y la nueva empieza vacía, con el aviso de pegar ahí el segundo problema.

«Actualizar y generar» (o Intro en un título) pide que las dos tengan título y algo de lo que dice el centro, sin contar los espacios: si falta algo, dice lo primero que falta y no cierra, y el aviso se va al escribir. Si está todo, la ventana se cierra y avisa una sola vez, aunque se pulse varias: de momento no sale hacia Remedy; cuando se conecte SIGLO, actualizará la original y creará la nueva. No guarda borrador.

## Cómo se invoca

`crearDivisor(raiz, { avisar })` devuelve `{ abrir(issue, alCerrar), cerrar() }`. La composición (`web/src/main.js`) se la da a la mesa (`web/src/issues/issues-view.js`, aún sin migrar) como `crearDivisor`; la mesa le pasa su aviso. `abrir` pinta la ventana en `raiz` (con Escape, `alCerrar`) y `cerrar` suelta el Escape. Cerrar la ventana (Cancelar, pulsar fuera sin haber empezado a pulsar dentro, o al generar) lo hace [abrir-las-acciones](../abrir-las-acciones/), que es quien la abre, como con el resto de las ventanas de la mesa, y llama a `cerrar`.

## De qué depende

- Ningún endpoint del bridge: de momento solo avisa.
- Del navegador: `FormData`.
- Compartido de incidencias ([compartido](../compartido/)): los nombres de las criticidades (`constantes.js`), el aviso de lo que falta y los campos de la ventana (`ayudantes-ventana.js`) y los estilos del formulario de las ventanas (`ventana.css`).
- Compartido global: `ui/html.js` (`esc`) y `ui/dialog.js` (`onEscape`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`) en las unitarias, y en el e2e el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), que deja la foto con la issue en el workspace del bridge y la da por cogida con `cogidas`, y `ayudantes-marcas.js`.

Las pruebas encuentran cada pieza por su marca `data-marca` (`ventana-de-dividir`, `generar-division`, `error-de-dividir`) o por el nombre de sus campos; el aviso de la app, por la suya (`aviso`, en `web/index.html`). El e2e no mira textos.

## Estilos

`dividir-issue.css`: la ventana grande con sus dos columnas, la fila del título y los datos, lo que dice el centro con el aviso de la nueva vacía, y el pie. El fondo de la ventana (`.iss-modal`) y la letra fija del número (`.iss-code`) son copia de `web/src/issues/issues.css` y van en la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: mientras la mesa esté en `web/src/issues/`, mandan los suyos y una copia no la pisa. Las del formulario (`.iss-act-form` y `.iss-act-err`) vienen del compartido de incidencias (`compartido/ventana.css`).

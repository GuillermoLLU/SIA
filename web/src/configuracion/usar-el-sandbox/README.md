# usar-el-sandbox

El sandbox, en Configuración → Conexiones: encendido, SIA lee y escribe en el entorno de pruebas (`npm run sandbox`: el Remedy falso y el Jira falso, `server/entorno-falso`) en lugar del Remedy y el Jira de las credenciales de la persona, que no cambian. El interruptor «Usar el sandbox» lo guarda ya, sin más botones: encendido, la tarjeta se marca, dice adónde va cada cosa (Remedy, con su usuario, y Jira), sale «Probar Remedy» y, en la barra de arriba, el distintivo «Sandbox», siempre a la vista para no confundirlo con el Remedy de verdad; apagado, dice que se usan las credenciales. Si no se puede guardar, el interruptor vuelve como estaba y lo dice. «Probar Remedy» entra en el Remedy falso y dice quién lee incidencias y dónde, una sola vez aunque se pulse dos; si no entra, su motivo y que se arranque el entorno.

Se pinta al arrancar (para el distintivo) y cada vez que se abre Configuración; si no se puede leer, lo dice.

## Cómo se invoca

`montarUsarElSandbox({ api, configuracion })`, desde `web/src/main.js`, con la ventana de [ventana-de-configuracion](../ventana-de-configuracion/) (`onOpen`). Devuelve la primera lectura (una promesa).

## De qué depende

- Bridge: `GET` y `PUT /api/config` (`sandbox`: `{ on }` y adónde van Remedy y Jira) y `POST /api/config/remedy/check` ([probar-remedy](../../../../server/configuracion/probar-remedy/)).
- Compartido global: `ui/dom.js` (`setStatus`), `ui/sin-repetir.js` (`sinRepetir`) y `ui/doble-clic.js` (`esUnClicDeMas`).
- La tarjeta está en `web/index.html`, en la sección Conexiones, y el distintivo, en la barra de arriba.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` y `ui/pruebas/ayudantes-marcas.js` (`conMarca`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: el sandbox en palabras y el aviso de conectado), con mutantes (`mutantes.js`), y la tarjeta con el DOM simulado y una API falsa (`sandbox.test.js`: pintar al arrancar y al abrir, encender, apagar y probar). Las pruebas encuentran sus piezas por su marca `data-marca` (`usar-el-sandbox`, `distintivo-del-sandbox`, `tarjeta-del-sandbox`, `probar-el-sandbox`, `estado-del-interruptor`, `detalle-del-sandbox` y `estado-del-sandbox`).

## Estilos

`usar-el-sandbox.css`: la tarjeta encendida, el interruptor, la nota de adónde va cada cosa y el distintivo de la barra.

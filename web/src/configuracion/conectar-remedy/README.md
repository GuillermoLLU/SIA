# conectar-remedy

El acceso a Remedy, para leer y escribir las incidencias: la URL de su API, el usuario y la contraseña, que se guardan solo en esta máquina. Al abrir Configuración sale lo guardado. «Guardar» manda la URL sin espacios ni barras finales, el usuario sin espacios y la contraseña tal cual, una sola vez aunque se pulse dos veces, y el aviso dice si se guardó o por qué no. «Probar» guarda lo escrito y entra en Remedy: dice quién lee incidencias y dónde, o el motivo por el que no entra. Lo que se prueba es la conexión que se usa: con el sandbox encendido ([usar-el-sandbox](../usar-el-sandbox/)), la del Remedy falso. Si no se puede leer lo guardado, también lo dice.

## Cómo se invoca

`montarConectarRemedy({ api, configuracion })`, desde `web/src/main.js`, con la ventana de [ventana-de-configuracion](../ventana-de-configuracion/) (`onOpen`).

## De qué depende

- Bridge: `GET` y `PUT /api/config` (`remedy`) y `POST /api/config/remedy/check` ([probar-remedy](../../../../server/configuracion/probar-remedy/)).
- Compartido global: `ui/dom.js` (`setStatus`), `ui/sin-repetir.js` (`sinRepetir`) y `ui/doble-clic.js` (`esUnClicDeMas`).
- El formulario está en `web/index.html`, en la sección Conexiones.
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` y `ui/pruebas/ayudantes-marcas.js` (`conMarca`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: lo que se guarda, los campos de lo guardado y el aviso de conectado), con mutantes (`mutantes.js`), y el formulario con el DOM simulado y una API falsa (`remedy.test.js`: leer, guardar y probar, con doble clic y sin poder). Las pruebas encuentran sus piezas por su marca `data-marca` (`url-de-remedy`, `usuario-de-remedy`, `contrasena-de-remedy`, `probar-remedy`, `guardar-remedy` y `estado-de-remedy`).

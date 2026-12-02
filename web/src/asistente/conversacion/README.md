# conversacion (web)

La conversación de un chat, hecha con las piezas que le pasa la composición: el hilo, lo que Copilot hace en directo, la caja de escribir con su pie, la búsqueda y el modelo. Si se está al final, se sigue al final cuando crece.

Lo enviado se ve al momento, antes de que Copilot lo repita, y se cambia por su eco, también si varios llegan juntos; sin eco en dos minutos se da por perdido. Un mensaje de más de 200.000 caracteres se rechaza, y uno que no se puede enviar tampoco sale: los dos se quedan escritos. Las órdenes «/model» y «/effort» no dejan mensaje. Al terminar el chat, la caja se apaga y lo dicho se puede leer.

## Cómo se invoca

`crearMontarConversacion(piezas)`, desde `web/src/main.js`, da cómo montar una conversación, que usan el Chat (`web/src/chat`) y el chat de una issue (`web/src/issues`). Las piezas son `crearHilo`, `crearEnDirecto`, `crearContestar`, `crearSinSesion`, `crearCajaDeEscribir`, `crearBusqueda`, `esconderLaCaja` y `crearElegirModelo`, de [hilo](../hilo/), [en-directo](../en-directo/), [contestar-a-copilot](../contestar-a-copilot/), [sin-sesion](../sin-sesion/), [caja-de-escribir](../caja-de-escribir/), [buscar-en-la-conversacion](../buscar-en-la-conversacion/), [esconder-la-caja](../esconder-la-caja/) y [elegir-modelo](../elegir-modelo/).

Se monta con `{ casa, saludo, urlDe, decir, parar, elegir, decidir, alComprobar, alEntrar, alAdjuntar, alPedirSkills, alCerrar, alPasarse }`. `decir`, `parar`, `elegir` y `decidir` mandan al chat y devuelven si se ha enviado. Sin `alPedirSkills` no lleva el botón de las skills y sin `alCerrar` no lleva «Nuevo chat», como en el chat de una issue. Devuelve cómo contarle lo que llega del bridge (`recibir`, `escribir`, `pensar`, `preguntar`, `dejarDePreguntar`, `acabarTurno` y `ponerModelo`) y `contarEstado`, `decir`, `anticipar`, `terminar`, `adjuntar`, `borrador`, `reponer`, `enfocar` y `quitar`.

## De qué depende

- El bridge cuenta la conversación ([contar-lo-que-dice](../../../../server/asistente/contar-lo-que-dice/), [seguir-el-turno](../../../../server/asistente/seguir-el-turno/), [preguntar-a-la-persona](../../../../server/asistente/preguntar-a-la-persona/) y [ponerse-al-dia](../../../../server/asistente/ponerse-al-dia/)) por el socket de quien la monta.
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat` y `escribir`) y `constantes.js` (`ADIOS`), en el e2e.

## Estilos

`conversacion.css`.

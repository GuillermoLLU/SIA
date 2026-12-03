# compartido de incidencias (web)

Lo que usan tres o más features del dominio incidencias de la web, y nada más. Son constantes y estilos: no tiene lógica ni pruebas propias; lo prueban las features que lo usan.

| Pieza | Qué es | Quién lo usa |
|---|---|---|
| `QUIEN_LA_VE` (`constantes.js`) | Quién ve una nota: Privada (solo tú), Interna (el equipo) y Pública (también el centro), con su nombre y para quién es | [ver-seguimiento](../ver-seguimiento/), [escribir-nota](../escribir-nota/) y [atender-llamada](../atender-llamada/) |
| `ETIQUETAS_DEL_METODO` (`constantes.js`) | Las nueve etiquetas del método del equipo en Remedy, con su código y su nombre | ver-seguimiento, escribir-nota y atender-llamada |
| `TELEFONO_DELANTE` (`constantes.js`) | El teléfono con el que empieza una nota de llamada (al menos cinco caracteres, con prefijo, espacios, paréntesis, guiones o una extensión) | ver-seguimiento, atender-llamada y [registrar-llamada](../registrar-llamada/) |
| `LLAMADAS` (`constantes.js`) | Las etiquetas de llamada de Remedy: CALLOK (atendida) y CALLKO (sin respuesta) | ver-seguimiento, atender-llamada y registrar-llamada |
| `ICONO_DE` (`constantes-iconos.js`) | El icono de quién ve una nota | ver-seguimiento, escribir-nota y atender-llamada |
| `DESPLEGAR` (`constantes-iconos.js`) | La flecha de desplegar | ver-seguimiento, escribir-nota y atender-llamada |
| `.iss-act-form` (`ventana.css`) | La caja del formulario de una ventana, con su cabecera, su título y su pie | [atender-llamada](../atender-llamada/), [contactar-centro](../contactar-centro/), [dividir-issue](../dividir-issue/), [escalar-issue](../escalar-issue/), [reasignar-escalado](../reasignar-escalado/), [reclamar-respuesta](../reclamar-respuesta/), [registrar-llamada](../registrar-llamada/), [resolver-issue](../resolver-issue/) y [traspasar-issue](../traspasar-issue/) |
| `.iss-act-err` (`ventana.css`) | El aviso en rojo de lo que falta o de lo que ha fallado | Las mismas nueve que `.iss-act-form` |
| `.iss-field` (`ventana.css`) | Un campo con su etiqueta, su caja de texto y su foco | Las mismas que `.iss-act-form`, menos dividir-issue |
| `.iss-dlg-p` (`ventana.css`) | La frase bajo la issue de un diálogo de confirmación | [devolver-a-la-cola](../devolver-a-la-cola/), resolver-issue y escalar-issue |

Cada feature que usa `ventana.css` la importa antes que su propia hoja, así que sus reglas propias de la misma especificidad la refinan.

Depende del compartido global de la web: `ui/html.js` (`svg`).

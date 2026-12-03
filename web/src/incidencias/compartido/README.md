# compartido de incidencias (web)

Lo que usan tres o más features del dominio incidencias de la web, y nada más. Son constantes: no tiene lógica ni pruebas propias; lo prueban las features que lo usan.

| Pieza | Qué es | Quién lo usa |
|---|---|---|
| `QUIEN_LA_VE` (`constantes.js`) | Quién ve una nota: Privada (solo tú), Interna (el equipo) y Pública (también el centro), con su nombre y para quién es | [ver-seguimiento](../ver-seguimiento/), [escribir-nota](../escribir-nota/) y [atender-llamada](../atender-llamada/) |
| `ETIQUETAS_DEL_METODO` (`constantes.js`) | Las nueve etiquetas del método del equipo en Remedy, con su código y su nombre | ver-seguimiento, escribir-nota y atender-llamada |
| `TELEFONO_DELANTE` (`constantes.js`) | El teléfono con el que empieza una nota de llamada (al menos cinco caracteres, con prefijo, espacios, paréntesis, guiones o una extensión) | ver-seguimiento, atender-llamada y [registrar-llamada](../registrar-llamada/) |
| `LLAMADAS` (`constantes.js`) | Las etiquetas de llamada de Remedy: CALLOK (atendida) y CALLKO (sin respuesta) | ver-seguimiento, atender-llamada y registrar-llamada |
| `ICONO_DE` (`constantes-iconos.js`) | El icono de quién ve una nota | ver-seguimiento, escribir-nota y atender-llamada |
| `DESPLEGAR` (`constantes-iconos.js`) | La flecha de desplegar | ver-seguimiento, escribir-nota y atender-llamada |

Depende del compartido global de la web: `ui/html.js` (`svg`).

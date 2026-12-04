# compartido de incidencias (web)

Lo que usan tres o más features del dominio incidencias de la web, y nada más: constantes, estilos y las fechas de una issue. Las fechas son lógica pura y llevan sus unitarias y sus mutantes en `pruebas/`; lo demás lo prueban las features que lo usan.

| Pieza | Qué es | Quién lo usa |
|---|---|---|
| `QUIEN_LA_VE` (`constantes.js`) | Quién ve una nota: Privada (solo tú), Interna (el equipo) y Pública (también el centro), con su nombre y para quién es | [ver-seguimiento](../ver-seguimiento/), [escribir-nota](../escribir-nota/) y [atender-llamada](../atender-llamada/) |
| `ETIQUETAS_DEL_METODO` (`constantes.js`) | Las nueve etiquetas del método del equipo en Remedy, con su código y su nombre | ver-seguimiento, escribir-nota y atender-llamada |
| `TELEFONO_DELANTE` (`constantes.js`) | El teléfono con el que empieza una nota de llamada (al menos cinco caracteres, con prefijo, espacios, paréntesis, guiones o una extensión) | ver-seguimiento, atender-llamada y [registrar-llamada](../registrar-llamada/) |
| `LLAMADAS` (`constantes.js`) | Las etiquetas de llamada de Remedy: CALLOK (atendida) y CALLKO (sin respuesta) | ver-seguimiento, atender-llamada y registrar-llamada |
| `ICONO_DE` (`constantes-iconos.js`) | El icono de quién ve una nota | ver-seguimiento, escribir-nota y atender-llamada |
| `DESPLEGAR` (`constantes-iconos.js`) | La flecha de desplegar | ver-seguimiento, escribir-nota y atender-llamada |
| `ESTADO` (`constantes.js`) | Los nombres de los estados de Remedy, en sus dos formatos (ASSIGNED o Assigned: Asignada) | [atender-llamada](../atender-llamada/), [datos-de-la-issue](../datos-de-la-issue/) y [detalle-de-la-issue](../detalle-de-la-issue/) |
| `CRITICIDAD` (`constantes.js`) | Los nombres de las criticidades de Remedy: Crítica, Alta, Media y Baja | [seguir-escalados](../seguir-escalados/), [datos-de-la-issue](../datos-de-la-issue/), [ver-relacionadas](../ver-relacionadas/), [atender-llamada](../atender-llamada/) y [dividir-issue](../dividir-issue/) |
| `MOTIVO` (`constantes.js`) | Los nombres de los motivos de Remedy por los que una issue está pendiente | seguir-escalados, datos-de-la-issue y [acciones-de-la-issue](../acciones-de-la-issue/) |
| `cuando` (`ayudantes-fechas.js`) | El día y la hora de una fecha de Remedy («04/10 11:44»); sin fecha, una raya | atender-llamada, datos-de-la-issue, [detalle-de-la-issue](../detalle-de-la-issue/), acciones-de-la-issue y seguir-escalados |
| `cuandoIso` (`ayudantes-fechas.js`) | El día y la hora, en hora local, de una fecha ISO de la base | seguir-escalados, datos-de-la-issue y ver-relacionadas |
| `hace` (`ayudantes-fechas.js`) | Cuánto hace de una fecha de Remedy: en minutos, horas o días, redondeado al más cercano | atender-llamada, datos-de-la-issue y ver-relacionadas |
| `cuandoFrenteA` (`ayudantes-fechas.js`) | Una fecha frente a hoy: HOY y la hora, o el día (con el año si es de otro); si no vale, una raya | atender-llamada, [ver-seguimiento](../ver-seguimiento/) y seguir-escalados |
| `.iss-act-form` (`ventana.css`) | La caja del formulario de una ventana, con su cabecera, su título y su pie | [atender-llamada](../atender-llamada/), [contactar-centro](../contactar-centro/), [dividir-issue](../dividir-issue/), [escalar-issue](../escalar-issue/), [reasignar-escalado](../reasignar-escalado/), [reclamar-respuesta](../reclamar-respuesta/), [registrar-llamada](../registrar-llamada/), [resolver-issue](../resolver-issue/) y [traspasar-issue](../traspasar-issue/) |
| `.iss-act-err` (`ventana.css`) | El aviso en rojo de lo que falta o de lo que ha fallado | Las mismas nueve que `.iss-act-form` |
| `.iss-field` (`ventana.css`) | Un campo con su etiqueta, su caja de texto y su foco | Las mismas que `.iss-act-form`, menos dividir-issue |
| `.iss-dlg-p` (`ventana.css`) | La frase bajo la issue de un diálogo de confirmación | [devolver-a-la-cola](../devolver-a-la-cola/), resolver-issue y escalar-issue |

Cada feature que usa `ventana.css` la importa antes que su propia hoja, así que sus reglas propias de la misma especificidad la refinan.

Depende del compartido global de la web: `ui/html.js` (`svg`).

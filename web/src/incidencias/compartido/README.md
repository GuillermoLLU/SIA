# compartido de incidencias (web)

Lo que usan tres o más features del dominio incidencias de la web, y nada más: constantes, estilos, una animación, las fechas de una issue, las piezas de su fila, sus rutas en el bridge y el aviso y los campos de las ventanas. Las fechas, las piezas de la fila y las rutas del bridge llevan sus unitarias y sus mutantes en `pruebas/`; el aviso y los campos de las ventanas, sus unitarias con el DOM simulado; las constantes y los estilos los prueban las features que los usan.

| Pieza | Qué es | Quién lo usa |
|---|---|---|
| `QUIEN_LA_VE` (`constantes.js`) | Quién ve una nota: Privada (solo tú), Interna (el equipo) y Pública (también el centro), con su nombre y para quién es | [ver-seguimiento](../ver-seguimiento/), [escribir-nota](../escribir-nota/) y [atender-llamada](../atender-llamada/) |
| `ETIQUETAS_DEL_METODO` (`constantes.js`) | Las nueve etiquetas del método del equipo en Remedy, con su código y su nombre | ver-seguimiento, escribir-nota y atender-llamada |
| `TELEFONO_DELANTE` (`constantes.js`) | El teléfono con el que empieza una nota de llamada (al menos cinco caracteres, con prefijo, espacios, paréntesis, guiones o una extensión) | ver-seguimiento, atender-llamada y [registrar-llamada](../registrar-llamada/) |
| `LLAMADAS` (`constantes.js`) | Las etiquetas de llamada de Remedy: CALLOK (atendida) y CALLKO (sin respuesta) | ver-seguimiento, atender-llamada y registrar-llamada |
| `ICONO_DE` (`constantes-iconos.js`) | El icono de quién ve una nota | ver-seguimiento, escribir-nota y atender-llamada |
| `DESPLEGAR` (`constantes-iconos.js`) | La flecha de desplegar | ver-seguimiento, escribir-nota y atender-llamada |
| `INFO` (`constantes-iconos.js`) | El icono de la marca de traspasada | La marca de traspasada de una fila (`ayudantes-piezas.js`) |
| `RECARGAR` (`constantes-iconos.js`) | El icono de recargar, junto a la fecha de la foto o en Refrescar | [cargar-foto](../cargar-foto/), [mirar-los-jira](../mirar-los-jira/) y [ver-backlog](../ver-backlog/) |
| `ESTADO` (`constantes.js`) | Los nombres de los estados de Remedy, en sus dos formatos (ASSIGNED o Assigned: Asignada) | [atender-llamada](../atender-llamada/), [datos-de-la-issue](../datos-de-la-issue/) y [detalle-de-la-issue](../detalle-de-la-issue/) |
| `CRITICIDAD` (`constantes.js`) | Los nombres de las criticidades de Remedy: Crítica, Alta, Media y Baja | [datos-de-la-issue](../datos-de-la-issue/), [atender-llamada](../atender-llamada/), [dividir-issue](../dividir-issue/) y la criticidad de una fila (`ayudantes-piezas.js`) |
| `MOTIVO` (`constantes.js`) | Los nombres de los motivos de Remedy por los que una issue está pendiente | seguir-escalados, datos-de-la-issue y [acciones-de-la-issue](../acciones-de-la-issue/) |
| `cuando` (`ayudantes-fechas.js`) | El día y la hora de una fecha de Remedy («04/10 11:44»); sin fecha, una raya | atender-llamada, datos-de-la-issue, [detalle-de-la-issue](../detalle-de-la-issue/), acciones-de-la-issue, seguir-escalados y [ver-resueltas](../ver-resueltas/) |
| `cuandoIso` (`ayudantes-fechas.js`) | El día y la hora, en hora local, de una fecha ISO de la base | datos-de-la-issue, [ver-backlog](../ver-backlog/) y la marca de traspasada de una fila (`ayudantes-piezas.js`) |
| `hace` (`ayudantes-fechas.js`) | Cuánto hace de una fecha de Remedy: en minutos, horas o días, redondeado al más cercano | atender-llamada, datos-de-la-issue, ver-relacionadas, [ver-en-curso](../ver-en-curso/) y [ver-backlog](../ver-backlog/) |
| `cuandoFrenteA` (`ayudantes-fechas.js`) | Una fecha frente a hoy: HOY y la hora, o el día (con el año si es de otro); si no vale, una raya | atender-llamada, [ver-seguimiento](../ver-seguimiento/) y seguir-escalados |
| `deLaIssue` (`ayudantes-bridge.js`) | La ruta de una issue en el bridge, con su id escapado (`/issues/INC%201`) | atender-llamada, [devolver-a-la-cola](../devolver-a-la-cola/), [editar-nota](../editar-nota/), [escalar-issue](../escalar-issue/), [reasignar-escalado](../reasignar-escalado/), [resolver-issue](../resolver-issue/), [traspasar-issue](../traspasar-issue/) y ver-seguimiento |
| `anotarEnElBridge` (`ayudantes-bridge.js`) | Dejar una nota en el Seguimiento de una issue (`POST /api/issues/:id/notes`), tal cual se le da | atender-llamada, [contactar-centro](../contactar-centro/), escribir-nota, reasignar-escalado, [reclamar-respuesta](../reclamar-respuesta/), [registrar-llamada](../registrar-llamada/) y traspasar-issue |
| `mostrarError` (`ayudantes-ventana.js`) | Poner un texto en el aviso de una ventana (`.iss-act-err`) y enseñarlo | atender-llamada, contactar-centro, [dividir-issue](../dividir-issue/), reasignar-escalado, reclamar-respuesta, registrar-llamada y traspasar-issue |
| `esconderError` (`ayudantes-ventana.js`) | Esconder el aviso de una ventana | contactar-centro, dividir-issue, reasignar-escalado, reclamar-respuesta y traspasar-issue |
| `camposDe` (`ayudantes-ventana.js`) | Lo escrito en cada campo de una ventana, por su nombre y sin recortar | atender-llamada, dividir-issue, escalar-issue, reasignar-escalado, registrar-llamada, resolver-issue y traspasar-issue |
| `.iss-act-form` (`ventana.css`) | La caja del formulario de una ventana, con su cabecera, su título y su pie | [atender-llamada](../atender-llamada/), [contactar-centro](../contactar-centro/), [dividir-issue](../dividir-issue/), [escalar-issue](../escalar-issue/), [reasignar-escalado](../reasignar-escalado/), [reclamar-respuesta](../reclamar-respuesta/), [registrar-llamada](../registrar-llamada/), [resolver-issue](../resolver-issue/) y [traspasar-issue](../traspasar-issue/) |
| `.iss-act-err` (`ventana.css`) | El aviso en rojo de lo que falta o de lo que ha fallado | Las mismas nueve que `.iss-act-form` |
| `.iss-field` (`ventana.css`) | Un campo con su etiqueta, su caja de texto y su foco | Las mismas que `.iss-act-form`, menos dividir-issue |
| `.iss-dlg-p` (`ventana.css`) | La frase bajo la issue de un diálogo de confirmación | [devolver-a-la-cola](../devolver-a-la-cola/), resolver-issue y escalar-issue |
| `iss-show` (`aparecer.css`) | La entrada de lo que aparece: de transparente a visible | [datos-de-la-issue](../datos-de-la-issue/), escalar-issue, [pantalla-de-trabajo](../pantalla-de-trabajo/) y resolver-issue |
| `.iss-foot` (`pie-de-tarjeta.css`) | El pie de una tarjeta de la mesa: una nota pequeña y apagada | [coger-siguiente](../coger-siguiente/), [seguir-escalados](../seguir-escalados/) y [ver-mi-historico](../ver-mi-historico/) |
| `criticidadHtml` (`ayudantes-piezas.js`) | La criticidad de una issue en su fila, con su nombre y su color | [seguir-escalados](../seguir-escalados/), [ver-relacionadas](../ver-relacionadas/), [ver-en-curso](../ver-en-curso/), [ver-resueltas](../ver-resueltas/) y [ver-backlog](../ver-backlog/) |
| `origenHtml` (`ayudantes-piezas.js`) | El origen de una issue en su fila: SGA o SISU, con su color | Las mismas cinco |
| `traspasadaHtml` (`ayudantes-piezas.js`) | La marca de traspasada de una issue y, en su icono, quién te la traspasó, cuándo y por qué, con sus marcas `data-marca` (`traspaso` y `caja-del-traspaso`) | seguir-escalados, ver-relacionadas, ver-en-curso y ver-resueltas, y [ver-el-traspaso](../ver-el-traspaso/), que coloca su caja |
| `.iss-col` (`columna.css`) | Una columna de la mesa: su cabecera con cuántas hay y su lista con un scroll fino que solo se ve al pasar por encima | seguir-escalados, ver-en-curso y ver-resueltas |
| `.iss-items`, `.iss-item`, `.iss-handed`, `.iss-tip` (`fila.css`) | La lista y la fila de una issue, y la marca de traspasada con su caja escondida (enseñarla es de [ver-el-traspaso](../ver-el-traspaso/)) | Las mismas cuatro que las piezas |

Cada feature que usa `ventana.css`, `aparecer.css`, `pie-de-tarjeta.css`, `columna.css` o `fila.css` la importa antes que su propia hoja, así que sus reglas propias de la misma especificidad la refinan.

Escalar y Resolver llevan su propio `mostrarError`, que con un texto ausente deja el aviso vacío, porque solo lo usan ellas dos.

Depende del compartido global de la web: `ui/html.js` (`svg`). En las pruebas, de `ui/api.js` (`createApi`) y de `ui/pruebas`: `ayudantes-red.js` (el bridge falso por red), `ayudantes-dom.js` (el DOM simulado) y `ayudantes-marcas.js` (`conMarca`).

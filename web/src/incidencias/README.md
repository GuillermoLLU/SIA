# incidencias (web)

La mitad web del dominio incidencias: las issues del servicio que trabaja el equipo. La mesa de cada persona ya está entera en sus features, y la monta la composición; de la carpeta suelta `web/src/issues` quedan el cliente de la mesa del bridge, el origen de una issue y lo que aún usa el Backlog, que sigue en `web/src/backlog` hasta migrarlo; la otra mitad, en el bridge, está en [server/incidencias](../../../server/incidencias/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [ver-backlog](ver-backlog/) | La lista del Backlog: las tarjetas que filtran, el buscador, la cola en el orden de la regla y la fecha de la foto que recarga | El Backlog |
| [ver-issue-del-backlog](ver-issue-del-backlog/) | El panel lateral de una issue del Backlog: lo que dice el centro, su ficha, sus notas de Remedy, quién la tiene ya y Priorizar | El Backlog → una fila |
| [gestionar-reglas](gestionar-reglas/) | Lista las reglas de priorización y las crea, edita, reordena y borra | Configuración → Priorización |
| [resolver-issue](resolver-issue/) | Resolver una issue: la nota interna, el mensaje al centro con sus imágenes, la categoría de cierre y el informe | La pantalla de trabajo de una issue → «Resolver» |
| [dividir-issue](dividir-issue/) | Dividir una issue que trae dos problemas: la original y la nueva, con lo que dice el centro repartido | La pantalla de trabajo de una issue → «Otras acciones» → «Dividir la issue» |
| [traspasar-issue](traspasar-issue/) | Traspasar una issue tuya a un compañero que conozca su origen o, como nota, a otro equipo | La pantalla de trabajo de una issue → «Otras acciones» → «Traspasar», o Seguimiento · Mías |
| [reasignar-escalado](reasignar-escalado/) | Reasignar el escalado de otro: a mí, que pasa a mi mesa con el motivo como nota, o, de momento de prueba, a un compañero que conozca su origen | Seguimiento · Equipo → «Reasignar», o el escalado de otro abierto |
| [contactar-centro](contactar-centro/) | Escribir al centro: el mensaje queda como nota pública en Seguimiento | La pantalla de trabajo de una issue → «Otras acciones» → «Contactar con el centro» |
| [reclamar-respuesta](reclamar-respuesta/) | Reclamar respuesta al tercero de una issue pendiente: queda como nota en Seguimiento | La pantalla de trabajo de una issue pendiente → «Reclamar respuesta» |
| [escribir-nota](escribir-nota/) | La barra de escribir una nota: quién la verá, su etiqueta, el texto y Enviar | La pantalla de trabajo de una issue → Seguimiento, abajo |
| [coger-siguiente](coger-siguiente/) | Coger la siguiente issue de tu cola y abrirla | La mesa → Hoy → «Asignar siguiente issue» |
| [cargar-foto](cargar-foto/) | Cargar la foto de las issues con el CSV de la consulta de Remedy | La mesa vacía → «Cargar CSV», o la mesa → Hoy → la fecha de los datos |
| [mirar-los-jira](mirar-los-jira/) | Mirar en el acto los Jira de los escalados y volver a leer la mesa | La mesa → Seguimiento → «Refrescar» |
| [pantalla-de-trabajo](pantalla-de-trabajo/) | La pantalla de trabajo de una issue: «Volver al panel», el título, las pestañas Detalle, Seguimiento y Relacionadas con sus paneles, los datos y el chat, que se amplía, o las acciones grandes si espera a un tercero | La mesa → una issue |
| [abrir-la-issue](abrir-la-issue/) | Abrir una issue al pulsar su fila: pedirla, pintar su pantalla de trabajo con lo que le da cada pieza y montar su chat, una sola vez aunque se pulse varias | La mesa → una issue |
| [abrir-las-acciones](abrir-las-acciones/) | Las ventanas de las acciones de una issue: abrir la de la acción elegida con la issue que toca y cerrarla con Cancelar o pulsando fuera, y los selectores de sus formularios | La pantalla de trabajo de una issue → sus acciones, y Seguimiento → «Traspasar» o «Reasignar» |
| [datos-de-la-issue](datos-de-la-issue/) | La tarjeta «Datos de la issue»: plegada, su resumen; desplegada, su estado y sus datos | La pantalla de trabajo de una issue → arriba a la derecha |
| [detalle-de-la-issue](detalle-de-la-issue/) | La pestaña Detalle: lo que dice el centro, la resolución en Remedy, la ficha y el historial de estados | La pantalla de trabajo de una issue → Detalle |
| [ver-relacionadas](ver-relacionadas/) | La pestaña Relacionadas: las enlazadas en Remedy, las abiertas del mismo centro y las parecidas, aún por conectar | La pantalla de trabajo de una issue → Relacionadas |
| [acciones-de-la-issue](acciones-de-la-issue/) | Las acciones de una issue: Resolver y Escalar a la vista y el resto en «Otras acciones», o, si espera a un tercero, a quién está escalada y sus acciones grandes | La pantalla de trabajo de una issue → arriba a la derecha y, si espera a un tercero, en el sitio del chat |
| [ver-la-mesa](ver-la-mesa/) | El panel de la mesa: dónde va cada pieza, las listas en que reparte tus issues, la mesa vacía, ponerse al día sola y la entrada en cascada | La vista Issues |
| [ver-mis-cifras](ver-mis-cifras/) | Las cinco cifras de la mesa: cogidas por semana, cogidas a tiempo, tiempo medio en coger, tiempo típico de resolución y Cola | La mesa → arriba |
| [ver-mi-historico](ver-mi-historico/) | La tarjeta «Histórico semanal»: lo que has cogido cada semana, SGA y SISU | La mesa → abajo a la derecha |
| [ver-en-curso](ver-en-curso/) | La columna «En curso»: tus issues asignadas o en curso, de la que más lleva a la que menos | La mesa → a la izquierda, arriba |
| [ver-resueltas](ver-resueltas/) | La columna «Resueltas recientes»: tus issues resueltas, de la última a la primera | La mesa → a la izquierda, abajo |
| [ver-el-traspaso](ver-el-traspaso/) | La caja de la marca «Traspasada»: quién te la traspasó, cuándo y por qué, al pasar por su icono | La mesa → la marca «Traspasada» de una fila |
| [ver-mi-dia](ver-mi-dia/) | La tarjeta «Hoy»: las resueltas frente al objetivo, su barra y las cogidas, en curso y pendientes | La mesa → arriba a la derecha |
| [seguir-escalados](seguir-escalados/) | La tarjeta Seguimiento: mis pendientes o los escalados de todo el equipo con su Jira, sus días sin moverse y Traspasar o Reasignar | La mesa → Seguimiento («Mías · Equipo») |
| [devolver-a-la-cola](devolver-a-la-cola/) | Devolver a la cola una issue tuya, después de confirmarlo | La pantalla de trabajo de una issue tuya → «Otras acciones» → «Devolver a la cola» |
| [ver-seguimiento](ver-seguimiento/) | La conversación de Seguimiento: las notas de Remedy y del equipo y los movimientos, plegadas nota a nota, con cuántas hay en la pestaña | La pantalla de trabajo de una issue → Seguimiento |
| [editar-nota](editar-nota/) | Editar una nota propia de las últimas 24 horas, en el sitio de su caja | La pantalla de trabajo de una issue → Seguimiento → «Editar» en la nota |
| [atender-llamada](atender-llamada/) | «Llamada de un centro»: buscar cualquier incidencia por su número, ver su detalle y sus últimas notas, y dejar lo que se habló como llamada atendida | La mesa → la tarjeta «Llamada de un centro», bajo «Hoy» |
| [registrar-llamada](registrar-llamada/) | Registrar una llamada al centro como nota interna: el teléfono propuesto y lo que se habló, o el intento si no responden | La pantalla de trabajo de una issue → «Otras acciones» → «Llamada» |
| [escalar-issue](escalar-issue/) | Escalar una issue a un equipo o unirla a un ticket ya escalado: coincidencias, destino, motivo con sus archivos, lo que pide el destino y el borrador del ticket | La pantalla de trabajo de una issue → «Escalar» |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, los diálogos y los avisos) y enlaza lo que una provoca en otra, sin reglas ni cálculos:

- **Priorización:** a gestionar-reglas le dice cuándo se entra en Priorización y, cuando cambian las reglas, recarga el Backlog.
- **El Backlog:** da ver-backlog y ver-issue-del-backlog a la vista heredada del Backlog (`web/src/backlog`), que crea el panel con su cliente del bridge y lo de asignar, y la lista con el panel a su derecha.
- **El panel de Issues** (`montarLaMesa`): crea el panel (ver-la-mesa) con las piezas de las demás: las cifras (ver-mis-cifras), las columnas En curso y Resueltas (ver-en-curso y ver-resueltas), la tarjeta Hoy (ver-mi-dia) con la fecha de los datos y «Cargar CSV» de cargar-foto y el botón de coger-siguiente, la tarjeta Seguimiento (seguir-escalados) con el «Refrescar» de mirar-los-jira, la Llamada de un centro (atender-llamada) y el histórico (ver-mi-historico). El panel no se repinta solo mientras la Llamada está ocupada o se elige el CSV, y se pone al día tras coger, devolver, traspasar a un compañero, mirar los Jira o cargar el CSV.
- **Abrir una issue:** abrir-la-issue, con el cliente de la mesa, la pantalla de trabajo, la conversación (ver-seguimiento), las piezas de la pantalla (escribir-nota, datos-de-la-issue, detalle-de-la-issue, ver-relacionadas y acciones-de-la-issue) y el chat de la issue (chat-de-issue, de asistente), abre la que se pulsa, la que toca al coger la siguiente y la que me quedo con ella abierta; al abrirla, el panel la deja, se cierra la ventana de una acción y se esconde la caja de la marca Traspasada (ver-el-traspaso), que también se esconde, con el chat, antes de pintar el panel. La issue abierta la leen devolver-a-la-cola, editar-nota y abrir-las-acciones.
- **La pantalla de trabajo:** pantalla-de-trabajo pinta lo que le da abrir-la-issue, le da el hueco del chat, avisa a la conversación al enseñar Seguimiento y vuelve al panel con «Volver al panel».
- **Las acciones:** abrir-las-acciones abre, desde acciones-de-la-issue y desde Seguimiento · Mías o Equipo, las ventanas de resolver-issue, escalar-issue, dividir-issue, registrar-llamada, contactar-centro, traspasar-issue, reclamar-respuesta y reasignar-escalado, y las cierra. Al resolver o escalar, el panel vuelve con lo nuevo y cada una avisa de lo hecho; al quedarse un escalado de otro, ver-la-mesa decide si se pone al día o vuelve a abrir la issue; y al anotar, llamar, contactar, reclamar, traspasar a otro equipo o editar una nota, Seguimiento se pone al día.

## Compartido

Las reglas de estilo que una feature comparte todavía con `web/src/issues/issues.css`, que sigue cargándose porque la importa el Backlog, las lleva como copia dentro de la capa `copia-de-la-mesa`, que pierde siempre frente a los estilos sin capa: una copia sin capa se carga después y pisa las reglas de la mesa con la misma especificidad, como pasaba con el relleno de sus columnas y de la pantalla de trabajo.


[compartido](compartido/): lo que usan tres o más features del dominio (quién ve una nota y sus iconos, la flecha de desplegar, las etiquetas del método, el teléfono delante de una nota de llamada, qué etiquetas son de llamada, los nombres de los estados, de las criticidades y de los motivos, las fechas de una issue, su ruta en el bridge y dejarle una nota, el aviso y los campos de las ventanas, y los estilos del formulario de las ventanas y la frase de los diálogos). Lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

En el navegador no guarda nada. La foto de las issues, cargada con el CSV de la consulta de Remedy, la guarda el bridge en el workspace de este ordenador; el CSV no se copia. Las reglas de priorización son de la base de la instancia: las lee, crea, cambia y borra el bridge. El borrador de Resolver, con sus imágenes y su categoría, y el de Escalar, solo con lo escrito, viven en la BBDD local de borradores de este ordenador, que guarda el bridge. Las notas escritas desde la barra de Seguimiento (privadas, internas o públicas, con su etiqueta si la llevan, y editables por quien las escribe durante 24 horas), las llamadas, los mensajes al centro, las reclamaciones y los traspasos a otro equipo quedan como notas del equipo en la base de la instancia, que guarda el bridge; el traspaso a un compañero lo mueve la base.

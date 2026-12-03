# incidencias (web)

La mitad web del dominio incidencias: las issues del servicio que trabaja el equipo. Se migra feature a feature desde las carpetas sueltas `web/src/issues` (la mesa de cada persona y la pantalla de trabajo de una issue) y `web/src/backlog` (el Backlog); la otra mitad, en el bridge, está en [server/incidencias](../../../server/incidencias/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [gestionar-reglas](gestionar-reglas/) | Lista las reglas de priorización y las crea, edita, reordena y borra | Configuración → Priorización |
| [resolver-issue](resolver-issue/) | Resolver una issue: la nota interna, el mensaje al centro con sus imágenes, la categoría de cierre y el informe | La pantalla de trabajo de una issue → «Resolver» |
| [dividir-issue](dividir-issue/) | Dividir una issue que trae dos problemas: la original y la nueva, con lo que dice el centro repartido | La pantalla de trabajo de una issue → «Otras acciones» → «Dividir la issue» |
| [traspasar-issue](traspasar-issue/) | Traspasar una issue tuya a un compañero que conozca su origen o, como nota, a otro equipo | La pantalla de trabajo de una issue → «Otras acciones» → «Traspasar», o Seguimiento · Mías |
| [reasignar-escalado](reasignar-escalado/) | Reasignar el escalado de otro: a mí, que pasa a mi mesa con el motivo como nota, o, de momento de prueba, a un compañero que conozca su origen | Seguimiento · Equipo → «Reasignar», o el escalado de otro abierto |
| [contactar-centro](contactar-centro/) | Escribir al centro: el mensaje queda como nota pública en Seguimiento | La pantalla de trabajo de una issue → «Otras acciones» → «Contactar con el centro» |
| [reclamar-respuesta](reclamar-respuesta/) | Reclamar respuesta al tercero de una issue pendiente: queda como nota en Seguimiento | La pantalla de trabajo de una issue pendiente → «Reclamar respuesta» |
| [escribir-nota](escribir-nota/) | La barra de escribir una nota: quién la verá, su etiqueta, el texto y Enviar | La pantalla de trabajo de una issue → Seguimiento, abajo |
| [editar-nota](editar-nota/) | Editar una nota propia de las últimas 24 horas, en el sitio de su caja | La pantalla de trabajo de una issue → Seguimiento → «Editar» en la nota |
| [atender-llamada](atender-llamada/) | «Llamada de un centro»: buscar cualquier incidencia por su número, ver su detalle y sus últimas notas, y dejar lo que se habló como llamada atendida | La mesa → la tarjeta «Llamada de un centro», bajo «Hoy» |
| [registrar-llamada](registrar-llamada/) | Registrar una llamada al centro como nota interna: el teléfono propuesto y lo que se habló, o el intento si no responden | La pantalla de trabajo de una issue → «Otras acciones» → «Llamada» |
| [escalar-issue](escalar-issue/) | Escalar una issue a un equipo o unirla a un ticket ya escalado: coincidencias, destino, motivo con sus archivos, lo que pide el destino y el borrador del ticket | La pantalla de trabajo de una issue → «Escalar» |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, los diálogos y los avisos). A gestionar-reglas le dice cuándo se entra en Priorización y, cuando cambian las reglas, recarga el Backlog. Resolver, Escalar, Dividir, la Llamada, Contactar con el centro, Reclamar respuesta, Traspasar, Reasignar, la Llamada de un centro, la barra de escribir una nota y editar la nota propia se los da a la mesa, que aún es `web/src/issues`: a todos menos a Dividir, con el cliente del bridge; a Dividir, tal cual, porque no usa el bridge. La mesa pinta la tarjeta de la Llamada de un centro en su panel, no se repinta mientras esa tarjeta está ocupada y la suelta al salir de Issues; la pantalla de trabajo pinta en Seguimiento la barra de escribir, que pone al día Seguimiento al anotar; a editar una nota le da la issue abierta y, de la conversación de Seguimiento, la nota, desplegarla, volver a pintarla al cancelar y ponerse al día al guardar; y la mesa suelta las dos al salir; los demás los abre desde la pantalla de trabajo (Traspasar, también desde Seguimiento · Mías, y Reasignar, desde Seguimiento · Equipo), cierra sus ventanas (Cancelar, Escape o pulsar fuera), se pone al día al resolver, al escalar, al traspasar a un compañero o al quedarse un escalado de otro, y pone al día Seguimiento al registrar una llamada, escribir al centro, reclamar o traspasar a otro equipo.

## Compartido

Aún no tiene: lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

En el navegador no guarda nada. Las reglas de priorización son de la base de la instancia: las lee, crea, cambia y borra el bridge. El borrador de Resolver, con sus imágenes y su categoría, y el de Escalar, solo con lo escrito, viven en la BBDD local de borradores de este ordenador, que guarda el bridge. Las notas escritas desde la barra de Seguimiento (privadas, internas o públicas, con su etiqueta si la llevan, y editables por quien las escribe durante 24 horas), las llamadas, los mensajes al centro, las reclamaciones y los traspasos a otro equipo quedan como notas del equipo en la base de la instancia, que guarda el bridge; el traspaso a un compañero lo mueve la base.

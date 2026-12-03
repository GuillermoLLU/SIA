# incidencias (web)

La mitad web del dominio incidencias: las issues del servicio que trabaja el equipo. Se migra feature a feature desde las carpetas sueltas `web/src/issues` (la mesa de cada persona y la pantalla de trabajo de una issue) y `web/src/backlog` (el Backlog); la otra mitad, en el bridge, está en [server/incidencias](../../../server/incidencias/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [gestionar-reglas](gestionar-reglas/) | Lista las reglas de priorización y las crea, edita, reordena y borra | Configuración → Priorización |
| [resolver-issue](resolver-issue/) | Resolver una issue: la nota interna, el mensaje al centro con sus imágenes, la categoría de cierre y el informe | La pantalla de trabajo de una issue → «Resolver» |
| [dividir-issue](dividir-issue/) | Dividir una issue que trae dos problemas: la original y la nueva, con lo que dice el centro repartido | La pantalla de trabajo de una issue → «Otras acciones» → «Dividir la issue» |
| [escalar-issue](escalar-issue/) | Escalar una issue a un equipo o unirla a un ticket ya escalado: coincidencias, destino, motivo con sus archivos, lo que pide el destino y el borrador del ticket | La pantalla de trabajo de una issue → «Escalar» |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, los diálogos y los avisos). A gestionar-reglas le dice cuándo se entra en Priorización y, cuando cambian las reglas, recarga el Backlog. Resolver, Escalar y Dividir se los da a la mesa, que aún es `web/src/issues`: a Resolver y a Escalar, con el cliente del bridge; a Dividir, tal cual, porque no usa el bridge. La mesa los abre desde la pantalla de trabajo, cierra sus ventanas (Cancelar, Escape o pulsar fuera) y se pone al día al resolver o al escalar.

## Compartido

Aún no tiene: lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

En el navegador no guarda nada. Las reglas de priorización son de la base de la instancia: las lee, crea, cambia y borra el bridge. El borrador de Resolver, con sus imágenes y su categoría, y el de Escalar, solo con lo escrito, viven en la BBDD local de borradores de este ordenador, que guarda el bridge.

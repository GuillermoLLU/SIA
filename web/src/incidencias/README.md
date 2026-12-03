# incidencias (web)

La mitad web del dominio incidencias: las issues del servicio que trabaja el equipo. Se migra feature a feature desde las carpetas sueltas `web/src/issues` (la mesa de cada persona y la pantalla de trabajo de una issue) y `web/src/backlog` (el Backlog); la otra mitad, en el bridge, está en [server/incidencias](../../../server/incidencias/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [gestionar-reglas](gestionar-reglas/) | Lista las reglas de priorización y las crea, edita, reordena y borra | Configuración → Priorización |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, los diálogos y los avisos). A gestionar-reglas le dice cuándo se entra en Priorización y, cuando cambian las reglas, recarga el Backlog.

## Compartido

Aún no tiene: lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

En el navegador no guarda nada. Las reglas de priorización son de la base de la instancia: las lee, crea, cambia y borra el bridge.

# conocimiento (web)

La mitad web del dominio conocimiento: lo que se ve y se hace en la web sobre la base de conocimiento de la instancia. Se migra feature a feature desde las carpetas sueltas de `web/src/`; la otra mitad, en el bridge, está en [server/conocimiento](../../../server/conocimiento/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [administrar-proyectos](administrar-proyectos/) | Lista los proyectos de la base con sus entradas, los crea y los borra | Configuración → Administración |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, los diálogos, los avisos y Configuración).

## Compartido

Aún no tiene: lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

No guarda nada en el navegador: los proyectos son de la base de conocimiento en uso, y los lee, crea y borra el bridge ([server/conocimiento](../../../server/conocimiento/)).

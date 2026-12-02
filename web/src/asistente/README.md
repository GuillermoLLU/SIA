# asistente (web)

La mitad web del dominio asistente: lo que se ve y se hace en la web con Copilot. Se migra feature a feature desde las carpetas sueltas de `web/src/` (`chat/` y `settings/`); la otra mitad, en el bridge, está en [server/asistente](../../../server/asistente/).

| Feature | Qué hace | Dónde |
|---|---|---|
| [cuenta-de-copilot](cuenta-de-copilot/) | La cuenta de Copilot y lo gastado, iniciar sesión por código de dispositivo y cerrarla | Configuración → Proveedores IA |

`web/src/main.js` monta cada feature con lo que necesita de la app (el cliente del bridge, Configuración, los avisos y los diálogos).

## Compartido

Aún no tiene: lo que usa con otros dominios es del compartido global de la web, en `web/src/ui/` y, para las pruebas, en [web/src/ui/pruebas](../ui/pruebas/).

## Datos

No guarda nada en el navegador. La sesión de Copilot la guarda su CLI en este equipo, y la lee y la cambia el bridge.

# quitar-otras-bases (bridge)

Quita de este equipo los rincones de las bases que no son la que se usa (todos, sin base). Si uno no se puede quitar, se avisa en el registro y sigue con los demás.

## Cómo se invoca

`crearQuitarOtrasBases(carpeta)` → `(base)`, desde `server/index.js`, con la carpeta de las bases del workspace. Se llama al arrancar, cuando cambia la base en uso y al olvidarla.

## De qué depende

- El disco.
- Compartido de asistente, solo en las pruebas: `compartido/pruebas/ayudantes-carpetas.js` (`carpetaTemporal`).

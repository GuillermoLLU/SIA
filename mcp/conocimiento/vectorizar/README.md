# vectorizar (MCP)

El vector de un texto, en JSON, calculado en este equipo con el modelo `Xenova/multilingual-e5-small` (384 dimensiones), sin ningún servicio de terceros. El prefijo es parte del contrato del modelo: `query` al buscar y `passage` al guardar.

El modelo se carga la primera vez que hace falta y se reusa; si no se puede cargar, falla y se vuelve a intentar la próxima vez. La primera descarga son unos 120 MB, que quedan guardados.

## Cómo se invoca

`crearVectorizar(cargar)` → `(prefijo, texto)`, desde `mcp/index.js`, con `cargarModelo(carpeta)` (`modelo.js`) sobre `~/.sia/models`: en la app instalada, la carpeta de la librería es de solo lectura y se borra al actualizar. Lo usan [buscar-conocimiento](../buscar-conocimiento/) y [guardar-entrada](../guardar-entrada/), por la composición.

## De qué depende

- El modelo, de Hugging Face, por `@xenova/transformers`.

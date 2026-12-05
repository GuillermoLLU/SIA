# conocimiento (servidor MCP)

El conocimiento de los chats: las herramientas del servidor MCP `knowledge` con las que Copilot busca, guarda, lista y borra en la base de conocimiento, cada una una feature, y lo que necesitan.

| Feature | Entrada |
|---|---|
| [buscar-conocimiento](buscar-conocimiento/) | La herramienta `search_knowledge` |
| [listar-contextos](listar-contextos/) | La herramienta `list_contexts` |
| [guardar-entrada](guardar-entrada/) | La herramienta `ingest_knowledge` |
| [listar-entradas](listar-entradas/) | La herramienta `list_entries` |
| [borrar-entrada](borrar-entrada/) | La herramienta `delete_entry` |
| [conexion-del-chat](conexion-del-chat/) | La base y los proyectos del chat, del entorno con el que arranca el servidor |
| [vectorizar](vectorizar/) | El vector de un texto, para buscar y para guardar |

`mcp/index.js` es la composición: lee la conexión del chat, abre con ella la base, crea vectorizar con el modelo de `~/.sia/models` y los contextos permitidos, y registra las cinco herramientas en el servidor MCP, que habla por stdio. `stdout` es el canal del protocolo: lo que se escriba en el registro va a `stderr`. Su `fetch` tolera el proxy de la red corporativa.

Lo lanza Copilot en cada chat, con la conexión por entorno ([servidor-de-conocimiento](../../server/asistente/servidor-de-conocimiento/)); sin base, el bridge no lo registra.

## Compartido

Lo usan las cinco herramientas:

- `con-acceso.js`: `conAcceso({ base, proyectos }, hacer)`, que responde sin hacer nada si el chat no tiene base o proyectos.
- `respuestas.js`: `texto(contenido)`, `fallo(motivo)` y `datos(valor)`, las respuestas de una herramienta: un texto, un error o unos datos en JSON (`datos`, en buscar-conocimiento, listar-contextos y listar-entradas).
- `constantes.js`: los avisos de sin base y sin proyectos (`SIN_BASE` y `SIN_PROYECTOS`) y la forma de un id (`ID`, de guardar, listar y borrar entradas).

Lo usan guardar-entrada, listar-entradas y borrar-entrada: `contextos-permitidos.js`, `crearContextosPermitidos({ base, proyectos })` → `()`, los ids de los contextos de los proyectos del chat, que se piden una vez; si la base no los da, falla y se vuelven a pedir.

En `pruebas/` están sus propias pruebas, con sus mutantes, y lo que comparten las de las features:

- `ayudantes.js`: la base falsa de las unitarias (`baseFalsa`), un cliente de supabase-js de verdad con el PostgREST falso del compartido global del bridge, que apunta lo que se le pide y falla donde se le diga; los contextos permitidos de los proyectos de prueba (`conPermitidos`); lo que dice una respuesta (`leido`); y si unos argumentos valen (`valida`).
- `ayudantes-e2e.js`: `abrirMcp(t, hallazgos)` arranca `mcp/index.js` con un HOME temporal y devuelve `{ llamar, tablas }`: `llamar(herramienta, argumentos)` la llama por el protocolo MCP y `tablas()` da lo que guarda la base falsa. Lo usan los e2e de las cinco herramientas.
- `falsos.js`: lo carga el servidor en los e2e (`--import`) y sustituye por red la base de conocimiento, que solo responde con su clave y los tokens del chat, y el modelo de embeddings (`modelo-falso.js`): nada sale a la red.
- `constantes.js`: las del arnés, los proyectos del chat y las tablas de prueba.

## Quién puede qué

Lo decide la base con Row Level Security: el servidor la abre con la clave publicable y los tokens de los proyectos de la persona, y solo deja ver y escribir lo de esos proyectos. Dentro de ellos, cada herramienta se queda con los proyectos elegidos para el chat. Guardar y borrar llevan en su descripción que la persona tiene que confirmarlo antes.

## Datos

Es dueño de los trozos del conocimiento con su vector (`context_chunks`), que crea y borra con su entrada. Las entradas (`context_entries`) las lee, crea y borra él, y el bridge las cuenta y las borra con su proyecto. Lee además los contextos (`contexts`), que son del bridge, y busca con la función `match_chunks` de la base. El modelo de embeddings se guarda en `~/.sia/models` de este equipo.

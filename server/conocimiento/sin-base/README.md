# sin-base (bridge)

Lo que hay cuando no hay base de conocimiento en uso: el aviso (`SIN_BASE`), con el que el router responde 503 a lo que la necesita, y un cliente hueco que admite cualquier cadena de llamadas y resuelve siempre con ese error, para la ruta que responde igual sin ella (la versión).

## Cómo se invoca

`clienteSinBase()` y `SIN_BASE`, desde `server/router.js`.

## De qué depende

- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

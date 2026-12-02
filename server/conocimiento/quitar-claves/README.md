# quitar-claves (bridge)

Quita la clave de poder de una persona de la base de conocimiento y la olvida en la instancia antes de borrarla del equipo, tenga las vistas que tenga. La de una base que la instancia ya no tiene solo se olvida.

Devuelve la lista de problemas, que quien borra no enseña. Si la base no deja quitarla, la instancia la conserva hasta que la persona se borra; entonces la clave queda en la base sin dueño en SIA y [revisar-claves](../revisar-claves/) la quita en su siguiente pasada. Va en la cola de claves del dominio.

## Cómo se invoca

`crearQuitarClaves(platform)` → `(jwt, id)` → problemas, desde `server/index.js`, que se la pasa a [borrar-persona](../../acceso/borrar-persona/). Todo va con el JWT de quien actúa.

## De qué depende

- El cliente de la base de la instancia, que le pasa la composición.
- Compartido de conocimiento: la cola (`compartido/cola.js`), las lecturas del acceso a la base y de las claves guardadas (`compartido/lecturas.js`) y el plan de cada persona (`compartido/aplicar-plan.js`), con una persona sin acceso.
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `baseDeClavesFalsa` y `baseQueRechaza`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

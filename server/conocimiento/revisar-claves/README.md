# revisar-claves (bridge)

Pone al día las claves de poder de todo el equipo en la base de conocimiento, persona a persona como [poner-al-dia-claves](../poner-al-dia-claves/), y después quita de la base las claves de SIA (las que se llaman `SIA · …`) que la instancia no tiene guardadas para nadie: las de alguien borrado a mano o las que una retirada fallida dejó atrás. No toca las claves que no son de SIA ni la del dueño.

Se lanza al cambiar un rol, porque cambia las vistas de quien lo tiene, y cuando entra alguien con la vista Personas, por si algo cambió fuera de SIA. Devuelve la lista de problemas: los de cada persona y el de la limpieza de cada base. Va en la cola de claves del dominio.

## Cómo se invoca

`crearRevisarClaves(platform)` → `(jwt)` → problemas, desde `server/index.js`, que se la pasa a [editar-rol](../../acceso/editar-rol/), que avisa con el primero, y al conocimiento asignado de la sesión (`server/knowledge/assigned-base.js`, como `syncPeople`), que al entrar quien gestiona Personas la lanza sin esperarla y deja los problemas en el registro del bridge. Todo va con el JWT de quien actúa.

## De qué depende

- El cliente de la base de la instancia, que le pasa la composición.
- Dato ajeno (acceso): las personas del equipo, con sus vistas y si tienen acceso (`platform_list_users`), que lee con ese cliente.
- Compartido de conocimiento: la cola (`compartido/cola.js`), las lecturas (`compartido/lecturas.js`), el plan de cada persona (`compartido/aplicar-plan.js`), quitar una clave de la base (`compartido/claves-de-la-base.js`), la tabla de claves de la base (`compartido/ayudantes-claves.js`), juntar los problemas (`compartido/problemas.js`) y el prefijo de las claves de SIA (`compartido/constantes.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `baseDeClavesFalsa` y `baseQueRechaza`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

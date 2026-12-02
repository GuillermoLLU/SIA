# poner-al-dia-claves (bridge)

Pone al día la clave de poder de una persona en la base de conocimiento después de darla de alta, cambiarle el acceso o asignarle proyectos. Cada persona tiene en la base su propia clave, con los permisos de sus vistas que la base sabe hacer cumplir (Laboratorio, `lab`, y Enlaces, `links`), y la instancia la guarda para dársela al entrar: nadie tiene más de lo que le toca y se le puede retirar a una sola persona.

- Con alguna de esas vistas y con acceso: si no tiene clave, se crea en la base (`SIA · <email>`, sin ser dueña) y se guarda en la instancia; si la tiene, se ponen al día su nombre y sus permisos; si la base ya no la tiene, se crea otra y se guarda en su lugar.
- Sin ninguna de esas vistas, sin acceso, con Administración (usa la del dueño) o si ya no está en el equipo: se quita de la base y se olvida en la instancia. Si la base no deja quitarla, la instancia la conserva para quitarla en la siguiente puesta al día.
- La clave de una base que la instancia ya no tiene solo se olvida.

Devuelve la lista de problemas, vacía si todo fue bien; quien la llama avisa con el primero. Va en la cola de claves del dominio, así que nunca se cruza con otra puesta al día (crearía dos claves para la misma persona).

## Cómo se invoca

`crearPonerAlDiaClaves(platform)` → `(jwt, id)` → problemas, desde `server/index.js`, que se la pasa a [dar-de-alta](../../acceso/dar-de-alta/), [editar-persona](../../acceso/editar-persona/) y [asignar-proyectos](../asignar-proyectos/). Todo va con el JWT de quien actúa.

## De qué depende

- El cliente de la base de la instancia, que le pasa la composición.
- Dato ajeno (acceso): las personas del equipo, con sus vistas y si tienen acceso (`platform_list_users`), que lee con ese cliente.
- Compartido de conocimiento: la cola (`compartido/cola.js`), las lecturas del acceso a la base y de las claves guardadas (`compartido/lecturas.js`) y el plan de cada persona (`compartido/aplicar-plan.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `baseDeClavesFalsa` y `baseQueRechaza`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

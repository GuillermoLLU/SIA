# cargar-base-asignada (bridge)

Al entrar, o al abrir la web con la sesión guardada, carga en el bridge la base de conocimiento que la instancia asigna a quien entra: su dirección y su clave publicable, los tokens de sus proyectos y su clave de poder (`platform_my_knowledge`, con su JWT). Es la base en uso de este bridge (la del último que entra), con la que se abren los chats, las skills y los enlaces. Sin proyectos va sin tokens; sin clave de poder, con la clave vacía; si la instancia no tiene base, o lo que da no tiene la forma de una base (ver el compartido en el [README del dominio](../README.md)), el bridge se queda sin base.

Si quien entra tiene la vista Personas, además lanza [revisar-claves](../revisar-claves/) con su JWT, por si algo cambió fuera de SIA, sin hacerle esperar: cada problema, o el fallo de la revisión, va al registro del bridge.

Sin una sesión válida no hace nada. Si no se puede cargar, lo deja en el registro del bridge y la entrada sigue; la base la cargará la primera petición que la necesite ([asegurar-base-asignada](../asegurar-base-asignada/)).

## Cómo se invoca

`crearCargarBaseAsignada(platform, autenticacion, baseAsignada, revisarClaves)` → `(token)`, desde `server/index.js`, que se la pasa a [iniciar-sesion](../../acceso/iniciar-sesion/) y a [sesion-guardada](../../acceso/sesion-guardada/) como lo que avisan al entrar.

## De qué depende

- El cliente de la base de la instancia y las sesiones de acceso (`autenticacion.context(token)`), que le pasa la composición, y la revisión de las claves ([revisar-claves](../revisar-claves/)).
- Compartido de conocimiento: la base en uso (`compartido/base-asignada.js`), su carga (`compartido/cargar-asignada.js`) y la sesión de quien llama, con los fallos al registro (`compartido/con-sesion.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `autenticacionFalsa` y `avisosDelRegistro`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

Esperar a que algo pase en el bridge del e2e (`pruebas/ayudantes.js`: `esperarA`) y lo asignado sin proyectos ni clave (`pruebas/constantes.js`: `FILA_SIN_PROYECTOS`) están duplicados en [recargar-base-asignada](../recargar-base-asignada/): solo los usan las dos.

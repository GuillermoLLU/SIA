# asegurar-base-asignada (bridge)

Carga la base de conocimiento asignada a quien llama cuando una petición la necesita y el bridge no la tiene, por ejemplo si se reinició con la web abierta o la carga al entrar falló; si no, la web la daría por perdida. Si llegan varias peticiones a la vez, hace una sola carga y todas esperan a esa; acabada, la siguiente vuelve a cargar. No revisa las claves del equipo. Sin una sesión válida no carga nada; si no se puede cargar, lo deja en el registro del bridge y la petición sigue sin base (503 «Sin base de conocimiento»).

## Cómo se invoca

`crearAsegurarBaseAsignada(platform, autenticacion, baseAsignada)` → `(token)`, desde `server/index.js`, que se la pasa a `server/router.js` (`ensureBase`), que la llama antes de las rutas que necesitan la base si no hay ninguna cargada.

## De qué depende

- El cliente de la base de la instancia y las sesiones de acceso (`autenticacion.context(token)`), que le pasa la composición.
- Compartido de conocimiento: la base en uso (`compartido/base-asignada.js`), su carga (`compartido/cargar-asignada.js`) y la sesión de quien llama, con los fallos al registro (`compartido/con-sesion.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `autenticacionFalsa` y `avisosDelRegistro`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

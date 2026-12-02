# recargar-base-asignada (bridge)

Vuelve a cargar la base de conocimiento asignada a quien llama, con su JWT, después de cambiar lo que tiene asignado: si eran sus propios proyectos, la base en uso cambia con ellos; si nada cambió, no avisa. Sin una sesión válida no hace nada; si no se puede leer, lo deja en el registro del bridge y conserva la base que había.

## Cómo se invoca

`crearRecargarBaseAsignada(platform, autenticacion, baseAsignada)` → `(token)`, desde `server/index.js`, que se la pasa a [asignar-proyectos](../asignar-proyectos/) como lo que hacer cuando cambia lo asignado, con el token de quien llama.

## De qué depende

- El cliente de la base de la instancia y las sesiones de acceso (`autenticacion.context(token)`), que le pasa la composición.
- Compartido de conocimiento: la base en uso (`compartido/base-asignada.js`), su carga (`compartido/cargar-asignada.js`) y la sesión de quien llama, con los fallos al registro (`compartido/con-sesion.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`, `autenticacionFalsa` y `avisosDelRegistro`) y `compartido/pruebas/constantes.js` (entre ellas `PROYECTO_1`, `BASE_E2E` y `GESTORA`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

Esperar a que algo pase en el bridge del e2e (`pruebas/ayudantes.js`: `esperarA`) y lo asignado sin proyectos ni clave (`pruebas/constantes.js`: `FILA_SIN_PROYECTOS`) están duplicados en [cargar-base-asignada](../cargar-base-asignada/): solo los usan las dos.

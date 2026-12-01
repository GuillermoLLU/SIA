# acceso (web)

Quién entra en SIA y qué ve: iniciar sesión, elegir la contraseña la primera vez, cerrar sesión, el candado (echarlo, cambiar su PIN y la puerta que tapa la pantalla hasta darlo) las personas del equipo y los roles, que dan a cada persona sus vistas y su regla. La mitad del bridge está en [server/acceso](../../../server/acceso/).

| Feature | Qué hace | Por dónde entra |
|---|---|---|
| [iniciar-sesion](iniciar-sesion/) | Entra con la sesión guardada o, si no vale, con la pantalla de la S, el formulario y el aviso de lo que falta en el equipo | Sale sola al abrir SIA |
| [elegir-contrasena](elegir-contrasena/) | Pide elegir contraseña si la puso un admin | Sale sola tras iniciar sesión |
| [cerrar-sesion](cerrar-sesion/) | Cierra la sesión y vuelve a la S | Configuración → «Cerrar sesión» |
| [bloquear](bloquear/) | Echa el candado; la primera vez pide elegir el PIN | Arrastrar la inicial de la barra de arriba, que pulsa `#lock-btn` |
| [cambiar-pin](cambiar-pin/) | Pone o cambia el PIN | Configuración → Seguridad |
| [desbloquear](desbloquear/) | Tapa la pantalla hasta dar el PIN | Sale sola: al abrir SIA con el candado echado, al bloquear y cuando el bridge responde 423 |
| [gestionar-personas](gestionar-personas/) | Equipo: lista las personas y las da de alta, edita y borra | Configuración → Equipo |
| [gestionar-roles](gestionar-roles/) | Lista los roles y los crea, edita y borra | Configuración → Equipo → «Roles» |

La composición encadena la entrada: `iniciarSesion` da el usuario a `elegirContrasena`, y solo entonces el resto de la app manda la sesión en sus peticiones.

## Compartido

- `sesion-guardada.js`: `sesionGuardada`, dónde vive la sesión en el navegador. `token()`, `cabeceras()` (`X-SIA-Auth`), `guardar(token, recordar)` (en el almacén del equipo con «Mantener la sesión»; si no, en el de la ventana; y olvida la anterior) y `olvidar()`. Lo usan iniciar-sesion, elegir-contrasena y cerrar-sesion, y la composición para sus peticiones y el socket.
- `tapar.js`: `taparPantalla(html)` pone la puerta (`.lock-gate`) sobre la app, que queda inerte y oculta, y `destaparPantalla` la quita. Trae `puerta.css`, sus estilos (`.lock-gate`, `.lock-card`, `body.locked .app` y la entrada `lock-in`). La usan iniciar-sesion, elegir-contrasena y desbloquear.
- `sin-repetir.js`: `sinRepetir(accion)`, que no vuelve a lanzar una acción mientras la anterior sigue en curso. La usan iniciar-sesion, elegir-contrasena, cerrar-sesion, bloquear y cambiar-pin.

- `pruebas/ayudantes-dom.js`: el DOM simulado de las unitarias (happy-dom), con la preferencia de movimiento elegible, sus fotogramas (`requestAnimationFrame`) y sus eventos (`Event`), que hace fallar la prueba ante cualquier error sin tratar, y cómo escribir, pulsar o teclear en él.
- `pruebas/ayudantes-red.js`: el bridge falso de las unitarias, por red (`fetch`): cada ruta responde lo que la prueba diga, y `sinRed` simula que no hay bridge.
- `pruebas/ayudantes-e2e.js`: el arnés de los e2e de pantalla. `abrirSia(t, { sesion, usuario, preparar })` arranca el bridge real en dos puertos libres con un HOME temporal, compila la web y la sirve con el preview de Vite, sin cliente de recarga (el modo desarrollo recargaba la página a mitad de prueba), abre el Google Chrome del equipo sin ventana y, salvo que la prueba diga lo contrario, crea la sesión por API; antes de abrir la página, `preparar` puede crear datos por la API con esa sesión. Cada prueba tiene los suyos y los cierra al acabar.
- `pruebas/supabase-falso.js`: sustituye Supabase por red dentro del proceso del bridge del e2e. Comprueba la base, deja entrar solo con la contraseña de la prueba, da el perfil del usuario que elija la prueba, cambia la contraseña, que quita la marca de cambiarla, y cierra sesión. El equipo empieza por ese usuario y se da de alta, se cambia y se borra; los roles empiezan sin ninguno y se listan, guardan y borran; la regla de priorización es la básica de serie; y las bases, los accesos y las claves van vacíos. El nombre interno de la VPN resuelve a una dirección privada.

## Datos

En el navegador: el token de la sesión (`sia-auth`) y el último email que entró (`sia-auth-email`). La sesión de verdad, el estado del candado y el PIN son del bridge.

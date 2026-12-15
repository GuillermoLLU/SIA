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
Sus propias pruebas, en `compartido/pruebas/`. El resto de lo que comparten sus features con otros dominios es del compartido global de la web: `ui/sin-repetir.js` (`sinRepetir`, que usan iniciar-sesion, elegir-contrasena, cerrar-sesion, bloquear y cambiar-pin) y los ayudantes de prueba de `ui/pruebas/` (el DOM simulado, el bridge falso por red, el arnés de e2e de pantalla, las marcas `data-marca`, que usan bloquear, cambiar-pin y gestionar-personas, y los de los diálogos, que usa gestionar-personas), descritos en su [README](../ui/pruebas/README.md).

## Datos

En el navegador: el token de la sesión (`sia-auth`) y el último email que entró (`sia-auth-email`). La sesión de verdad, el estado del candado y el PIN son del bridge.

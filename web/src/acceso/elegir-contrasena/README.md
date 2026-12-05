# elegir-contrasena

Si la contraseña de quien entra la puso un admin, antes de ver la app elige la suya. La pantalla tapa la app con la S, dos campos («Contraseña nueva» y «Repítela»), la política a la vista y la firma de Inditex, con el foco en el primer campo.

Al guardar, si falta alguna de las dos, está en blanco o no coinciden, lo dice sin preguntar al bridge. La política (de 6 a 1024 caracteres) la aplica el bridge, que da el motivo; nada se recorta. Guardar varias veces seguidas lo manda una sola vez. Con la contraseña cambiada, la pantalla se va y la app sigue sin la marca de cambiarla.

Sus estilos están en `elegir-contrasena.css`. Comparte con [iniciar-sesion](../iniciar-sesion/) `.login-card`, `.login-input`, `.login-go` y la sacudida, duplicados en las dos hojas; aquí `.login-card.login-password` pesa más para que el orden de carga no lo tape.

## Cómo se invoca

`elegirContrasena({ usuario, apiBase, logoHtml, corpHtml, pintarTema })` → promesa con el usuario, desde `web/src/main.js`, con el que devuelve [iniciar-sesion](../iniciar-sesion/). Si el usuario no tiene que cambiarla, lo devuelve tal cual, sin pantalla.

## De qué depende

- Bridge: `POST /api/auth/password` ([server/acceso/elegir-contrasena](../../../../server/acceso/elegir-contrasena/)).
- Compartido de acceso: `sesion-guardada.js` y `tapar.js`.
- Compartido global: `ui/sin-repetir.js` (`sinRepetir`).
- Compartido global: `ui/api.js` (`createApi`) y `ui/net-warning-view.js` (la sacudida).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

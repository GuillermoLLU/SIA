# iniciar-sesion

La pantalla de entrada a SIA. Al abrir la app, si hay una sesión guardada y el bridge la da por buena, entra sin pantalla; si el bridge dice que ya no vale, la olvida; sin bridge o con otro fallo, la conserva y enseña la pantalla igualmente.

La pantalla tapa la app y solo enseña la S y la firma de Inditex. Pulsar la S comprueba el equipo (certificados del cliente y VPN): si está listo, en su sitio aparece el formulario, con el último email que entró ya escrito; si falta algo, el aviso de lo que falta, con su guía y «Reintentar». Un clic fuera del formulario o del aviso vuelve a la S y vacía la contraseña, salvo si se empezó a pulsar dentro. Pulsar la S, «Reintentar» o enviar varias veces seguidas lo hace una sola vez.

Al enviar, si falta el email, la contraseña o los dos, o están en blanco, lo dice sin preguntar al bridge. Lo demás lo valida el bridge, que da el motivo; nada se recorta. Con «Mantener la sesión» marcado, que es lo de serie, el token se guarda en el equipo; sin marcar, solo en la ventana. Al entrar, la firma sube al centro con la bienvenida y el nombre y la app aparece; sin bienvenida si hay que cambiar la contraseña o si el sistema pide menos movimiento.

En desarrollo, junto al aviso aparece «Modo Dev»: pasa al formulario sin comprobar el equipo y, si al entrar falta algo, lo dice en el formulario en lugar de volver al aviso.

Sus estilos están en `iniciar-sesion.css`.

## Cómo se invoca

`iniciarSesion({ apiBase, logoHtml, corpHtml, dev, pintarTema })` → promesa con el usuario, desde `web/src/main.js`. La composición le da la S, la firma, si está en desarrollo y cómo pintar el tema antes de enseñar la pantalla, y pasa el usuario a [elegir-contrasena](../elegir-contrasena/).

## De qué depende

- Bridge: `GET /api/auth/me` ([server/acceso/sesion-guardada](../../../../server/acceso/sesion-guardada/)), `POST /api/auth/check` ([server/acceso/comprobar-equipo](../../../../server/acceso/comprobar-equipo/)) y `POST /api/auth/login` ([server/acceso/iniciar-sesion](../../../../server/acceso/iniciar-sesion/)).
- Compartido de acceso: `sesion-guardada.js` y `tapar.js`.
- Compartido global: `ui/sin-repetir.js` (`sinRepetir`).
- Compartido global: `ui/api.js` (`createApi`), `ui/html.js` (`esc`), `ui/dom.js` (`pressStartedIn`, `prefersReducedMotion`) y `ui/net-warning-view.js` (el aviso y la sacudida).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado) y `ayudantes-red.js` (el bridge falso por red) en las unitarias, y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

## Datos

Guarda en el almacén del equipo el último email que entró (`sia-auth-email`).

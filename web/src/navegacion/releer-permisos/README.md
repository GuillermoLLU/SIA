# releer-permisos

Lo que abre la base de conocimiento con la clave de poder de quien ha entrado: el Laboratorio, la caja Administración y la columna de Enlaces (verlos y, si la clave lo permite, editarlos), siempre que la persona tenga además esa vista. Los permisos pueden cambiar sin que este SIA se entere (en Equipo le cambian a alguien sus vistas, y con ellas su clave), así que se vuelven a mirar al entrar, al volver el foco o la vista a la ventana (una vez aunque lleguen juntos, y no antes de 10 s de la última) y cada dos minutos, salvo con la pantalla bloqueada. En la revisión automática solo se repinta si algo ha cambiado. Una instancia sin base es un cambio real: fuera lo que depende de ella, sin reintentos. Un fallo pasajero esconde solo al entrar; después se reintenta cada 15 s hasta cuatro veces, sin esconder nada.

## Cómo se invoca

`vigilarLosPermisos({ api, persona, alCambiar, alPerder })`, desde `web/src/main.js`. `alCambiar(abre, { quiet, changed })` recibe lo que abre la base (`{ lab, admin, links, linksEdit }`); `alPerder()`, sin base. Devuelve `{ mirar(), permisos() }`: la composición mira al arrancar y al desbloquear, y da `permisos` al Laboratorio.

## De qué depende

- Bridge: `GET /api/admin/check` ([server/conocimiento/ver-permisos](../../../../server/conocimiento/ver-permisos/)).
- Compartido de navegacion: `puedeVer`.
- De [acceso](../../acceso/): las vistas de la persona, por la composición; si la pantalla está bloqueada, por `body.locked`, que pone [desbloquear](../../acceso/desbloquear/).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js`.

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: lo que abre la base y cuándo toca revisar), con mutantes (`mutantes.js`), y la vigilancia con una API falsa, el DOM simulado y el reloj de `node:test` (`permisos.test.js`: si cambia, sin base, los reintentos, el foco, la vista, la pantalla bloqueada y cada dos minutos). No lleva e2e propio: nadie la usa, sale sola, y su efecto (las cajas de Configuración) lo prueban los e2e de [administrar-proyectos](../../conocimiento/administrar-proyectos/), [gestionar-enlaces](../../conocimiento/gestionar-enlaces/) y [laboratorio](../../conocimiento/laboratorio/), que abren SIA con una base y esperan sus cajas.

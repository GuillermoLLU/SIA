# desbloquear

La puerta del candado: tapa la pantalla y deja la app de debajo inerte hasta dar el PIN. Solo enseña la S, cuatro casillas y la firma de Inditex. Ninguna tecla sale de ella y el foco se queda en el PIN. Con el correcto, las casillas se ponen en verde y la puerta se va; con otro, se sacuden y se vacían. Tras cinco fallos, las casillas se apagan y cuenta los segundos de espera que da el bridge. Abrirla mientras ya está abierta da la misma puerta.

Sus estilos están en `desbloquear.css`. La puerta en sí (tapar y destapar la app, `.lock-gate`, `.lock-card`, `body.locked .app` y la entrada `lock-in`) es del compartido de acceso, `tapar.js` y `puerta.css`.

## Cómo se invoca

`crearPuerta({ api, logoHtml, corpHtml })` → `{ abrir({ largo }) }`, desde `web/src/main.js`, que le da la S y la firma. `abrir` devuelve una promesa que se cumple al desbloquear; sin `largo`, 4 casillas. La abren la composición al arrancar o con un 423, [bloquear](../bloquear/) y el Chat.

## De qué depende

- Bridge: `POST /api/lock/off` ([server/acceso/desbloquear](../../../../server/acceso/desbloquear/)).
- Compartido de acceso: `tapar.js`. `digitos.js`, que deja solo las cifras y hasta el largo, es suyo.
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes-dom.js` (el DOM simulado) en las unitarias y el arnés de e2e de pantalla (`compartido/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes) en el e2e.

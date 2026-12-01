# desbloquear

La puerta del candado: tapa la pantalla y deja la app de debajo inerte hasta dar el PIN. Solo enseña la S, cuatro casillas y la firma de Inditex. Ninguna tecla sale de ella y el foco se queda en el PIN. Con el correcto, las casillas se ponen en verde y la puerta se va; con otro, se sacuden y se vacían. Tras cinco fallos, las casillas se apagan y cuenta los segundos de espera que da el bridge. Abrirla mientras ya está abierta da la misma puerta.

Sus estilos están en `desbloquear.css`. Comparte con el inicio de sesión `.lock-gate`, `.lock-card`, `body.locked .app` y la entrada `lock-in`, que están en las dos hojas mientras el inicio de sesión no se migre.

## Cómo se invoca

`crearPuerta({ api, logoHtml, corpHtml })` → `{ abrir({ largo }) }`, desde `web/src/main.js`, que le da la S y la firma. `abrir` devuelve una promesa que se cumple al desbloquear; sin `largo`, 4 casillas. La abren la composición al arrancar o con un 423, [bloquear](../bloquear/) y el Chat.

## De qué depende

- Bridge: `POST /api/lock/off` ([server/acceso/desbloquear](../../../../server/acceso/desbloquear/)).
- Nada del compartido de acceso: `digitos.js`, que deja solo las cifras y hasta el largo, es suyo.

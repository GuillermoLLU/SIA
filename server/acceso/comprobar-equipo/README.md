# comprobar-equipo (bridge)

`POST /api/auth/check`: comprueba si el equipo está listo para la red del cliente; lo pide la web al pulsar la S y «Reintentar». Pregunta a la base de la instancia: si rechaza el certificado, recarga los certificados del sistema y vuelve a probar una vez. Después mira la VPN resolviendo el nombre interno de `sia-instance.json` (`vpn.probeHost`), si lo hay. No pide sesión: va antes de iniciarla.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Listo |
| 503 `{ error, code, help? }` | Falta algo: `certs` (con la guía), `vpn` o `certs-vpn` (con la guía); o la base no responde por otro motivo, sin `code` |
| 404 | Otro método |

## Cómo se invoca

`rutaComprobarEquipo({ platform, refreshCerts, onVpn, vpnHost })`, desde `server/index.js`, que le da el cliente de la base, cómo recargar los certificados, cómo saber si un nombre resuelve dentro de la VPN y cuál.

## De qué depende

- La base de la instancia: `platform.health`.
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/client-network.js` (`clientNetworkError`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servir`).

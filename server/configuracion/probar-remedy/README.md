# probar-remedy (bridge)

`POST /api/config/remedy/check`: probar la conexión con Remedy desde Configuración → Conexiones, con la que se usa: la del sandbox si está encendido (el Remedy falso, `npm run sandbox`) o, si no, la de las credenciales de la persona. Entra y lee una incidencia (`remedy/client.js`, `check`).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, user, url }` | Entra y lee: quién y dónde |
| Estado de Remedy, con su motivo | No entra (usuario o contraseña, sin permiso…) |
| 503 | No se llega a Remedy |
| 401 | Sin sesión (router) |

## Cómo se invoca

`rutaProbarRemedy(remedy)`, desde `server/index.js`, con el cliente de Remedy de la composición, que le pasa `POST /api/config/remedy/check`. Es de cada persona: sin gate.

## De qué depende

- El cliente de Remedy (`remedy/client.js`), que le pasa la composición.
- Compartido global: `shared/http.js` (`json`).
- Solo en las pruebas: `shared/pruebas/ayudantes.js` (`servir`, `pedir`).

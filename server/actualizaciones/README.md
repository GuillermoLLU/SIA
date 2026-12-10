# actualizaciones (bridge)

Si hay una versión de SIA más nueva que la instalada. Quien publica SIA deja la última en la tabla `app_version` de la base de conocimiento (`scripts/announce-release.mjs`), y el bridge la compara con la suya. Hoy ninguna pantalla de la web la pide.

| Feature | Ruta |
|---|---|
| [comprobar-version](comprobar-version/) | `GET /api/version` |

La composición (`server/index.js`) la monta en `/api/version` para `GET`; otro método da 404. No pide sesión ni base en uso (sesion-exigida y base-exigida la dejan pasar).

## Datos

No es dueño de ningún dato: lee la fila 1 de `app_version` de la base en uso, si la hay.

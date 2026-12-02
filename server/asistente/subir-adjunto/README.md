# subir-adjunto (bridge)

`POST /api/upload { name, data }`: guarda en este equipo un fichero para un chat, que llega en base64, y responde con su nombre y su ruta. La ruta es la que va con el mensaje para que Copilot, que corre en esta misma máquina, lo lea.

El nombre con el que se guarda es `<n>-<base>.<extensión>`: un número por cada subida desde que arrancó el bridge, el nombre sin carpetas con lo que no sea letra sin tilde, número, `_` o `-` cambiado por `_` y hasta 40 caracteres, y la extensión en minúsculas. Sin nombre es `adjunto`; sin extensión, `bin`, para que no pase por una imagen. Nunca pisa otro fichero, y solo lo puede leer quien usa el equipo.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok, name, absPath }` | Guardado |
| 400 | El nombre no es un texto de hasta 200 caracteres, el fichero está vacío o no es base64, o lo enviado no es JSON, con su motivo |
| 401 | Sin sesión (router) |
| 413 «Lo enviado es demasiado grande.» | Pasa de 40.000.000 de caracteres (`shared/http.js`) |
| 500 «Error interno.» | No se puede escribir (el motivo, solo en el registro del bridge) |

## Cómo se invoca

`rutaSubirAdjunto(carpeta)(req, res)`, desde `server/index.js`, que la crea con la carpeta de adjuntos del workspace y le pasa `POST /api/upload`.

## De qué depende

- La carpeta de adjuntos, que crea la composición al arrancar.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`servirConSesion` y `pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`).

La carpeta temporal de sus pruebas (`pruebas/ayudantes.js`) es igual que la de [ver-adjunto](../ver-adjunto/): solo la usan las dos.

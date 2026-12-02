# ver-adjunto (bridge)

`GET /api/uploads/:nombre`: un fichero subido con [subir-adjunto](../subir-adjunto/), con el tipo de su extensión (binario si no se conoce). Lo pide la conversación para enseñar lo adjuntado. No pide sesión: una imagen en la página no lleva cabeceras. Va sin dejarle ejecutar guiones (`Content-Security-Policy`) ni adivinar el tipo (`nosniff`), porque el contenido es de quien lo subió.

| Respuesta | Cuándo |
|---|---|
| 200 | El fichero |
| 404 «no encontrado» | El nombre no tiene la forma de un adjunto o no está |
| 500 «Error interno.» | No se puede leer (el motivo, solo en el registro del bridge) |

## Cómo se invoca

`rutaVerAdjunto(carpeta)(req, res, partes)`, desde `server/index.js`, que la crea con la carpeta de adjuntos del workspace y le pasa `GET /api/uploads/:nombre`.

## De qué depende

- La carpeta de adjuntos.
- Compartido global: `shared/http.js` (`json` y `failed`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`servirConSesion` y `pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`).

La carpeta temporal de sus pruebas (`pruebas/ayudantes.js`) es igual que la de [subir-adjunto](../subir-adjunto/): solo la usan las dos.

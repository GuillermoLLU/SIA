# adjuntar-imagen (bridge)

`PUT /api/issues/:id/draft/file { name, type, data }`: añade una imagen al borrador de Resolver, en base64, y dice su número (en el texto va como `[imagenN]`; uno quitado no se reutiliza), su nombre, su tipo y lo que pesa. Si aún no había borrador, lo empieza. Solo sobre una issue de la foto que sea de quien llama (su responsable en Remedy o cogida por él en SIA) y aún abierta (Asignada, En curso o Pendiente): la web lo enseña así, pero el bridge no se fía de lo que le llegue (`compartido/resoluble.js`).

No se fía del navegador: el nombre, sin rutas, sin espacios alrededor y hasta 200 caracteres, y sin caracteres de control o invisibles (como el que da la vuelta al texto para que «gpj.exe» parezca «exe.jpg»); nada que se pueda ejecutar; un base64 bien formado de hasta 15 MB, y solo imágenes: por su tipo y por lo que lleva dentro (PNG, JPEG, GIF, WebP, AVIF o SVG), así que un texto llamado «rota.png» no pasa. Como mucho 10 por borrador.

| Respuesta | Cuándo |
|---|---|
| 200 `{ at, image: { n, name, type, size } }` | Añadida |
| 400 «Falta el archivo.» | Sin nombre o sin contenido |
| 400 «El nombre del archivo tiene caracteres ocultos: cámbialo.» | Lleva caracteres de control o invisibles |
| 400 «Ese tipo de archivo no se puede adjuntar: es un ejecutable.» | Su extensión es de un ejecutable |
| 400 «El archivo no ha llegado bien.» | No es base64 |
| 400 «El adjunto pasa de 15 MB: elige otro más pequeño.» | Pesa más de 15 MB |
| 400 «Solo se adjuntan imágenes.» | Su tipo no es de imagen |
| 400 «Ese archivo no es una imagen.» | Lo que lleva dentro no es una imagen, diga lo que diga su tipo |
| 400 «Como mucho 10 imágenes por resolución.» | Ya tiene 10 |
| 404 «No existe.» | El id no es el de una issue |
| 403 «Solo puedes resolver tus incidencias.» | No es suya |
| 404 «Esa incidencia ya no está en la foto.» | No está en la foto |
| 409 «Esta incidencia ya está resuelta o cerrada.» | Ya no está abierta |
| 503 «La BBDD local de borradores no está disponible.» / «No se ha podido guardar …» | Sin BBDD o si falla al guardar |
| 401 / 403 / 423 | Sin sesión, sin la vista Issues o con el candado echado (router) |
| Estado de la base | La base lo rechaza, con su motivo; 503 si no responde |

## Cómo se invoca

`rutaAdjuntarImagen({ foto, platform, borradores })`, desde `server/index.js`, que le pasa `PUT /api/issues/:id/draft/file`.

## De qué depende

- La base de la instancia (`platform_issue_claims`), por el cliente que le pasa la composición, con el JWT de quien llama.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición), la BBDD local de borradores (`compartido/borradores.js`: un SQLite en `<workspace>/issues/borradores.sqlite` de este ordenador, que abre la composición y no sale de aquí), si es suya y se puede resolver (`compartido/resoluble.js`), si lo que llega es un objeto (`compartido/es-objeto.js`) y la forma del id y su aviso (`compartido/constantes.js`).
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`) y `shared/con-estado.js` (`conEstado`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`borradoresEn`, `fotoCon`, `issue`, `plataformaFalsa`, `servirComo`), `compartido/pruebas/constantes.js` (`ANA` y `PNG`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

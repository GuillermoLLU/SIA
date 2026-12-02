# adjuntar (web)

Sube al bridge lo que se adjunta a un chat y lo pone en su caja: lo elegido en el selector del sistema, lo pegado (imágenes copiadas o ficheros) y lo arrastrado sobre su panel, que mientras tanto enseña «Suelta aquí para adjuntar». Pulsar varias veces el clip abre un solo selector.

Pegar texto o soltar lo que no son ficheros no lo toca. Solo se pega en el panel que se ve. Si algo no se puede subir (vacío, ilegible o rechazado por el bridge), dice el motivo. Al elegir o soltar sin un chat abierto que admita mensajes, lo dice y no sube nada; al pegar, lo deja pasar.

## Cómo se invoca

`crearAdjuntar({ api, destino, dialogos })`, que `web/src/main.js` pasa al Chat (`web/src/chat`) y al chat de una issue (`web/src/issues`). `destino()` da el chat que recibe los adjuntos, con su `adjuntar`, o `null` si no hay ninguno que los admita. Lo que se sube es de ese chat: si se cierra antes de acabar, se descarta. Devuelve `{ elegir, escuchar }`: `elegir()` abre el selector y `escuchar(panel)` atiende lo que se pega y se suelta, y da cómo dejar de hacerlo.

## De qué depende

- El bridge, por el cliente que le pasan: `POST /api/upload` ([subir-adjunto](../../../../server/asistente/subir-adjunto/)).
- Del navegador: `FileReader` y el selector de ficheros.
- Compartido global: `ui/html.js` (`esc`).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y `ui/pruebas/constantes.js` (`E2E`), en el e2e.
- Compartido del dominio, solo en las pruebas: `compartido/pruebas/ayudantes-e2e.js` (`abrirChat`, `abrirPortada` y `escribir`), en el e2e.

Qué extensiones son de imagen lo dice aquí y en [hilo](../hilo/), cada uno con su copia.

## Estilos

`adjuntar.css`.

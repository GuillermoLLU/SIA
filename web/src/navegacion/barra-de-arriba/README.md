# barra-de-arriba

La barra de arriba, para todo el mundo (`body.top-nav`). A la izquierda, la inicial de la persona: pulsarla abre Configuración y arrastrarla a la derecha bloquea (la pantalla se va difuminando; al final se bloquea sin soltar y, pasada la mitad, al soltar; un clic con el pulso movido, menos de 4 px, no es arrastrar, y el clic que sigue a un arrastre no abre nada). Con doble clic, la inicial y el botón del Chat hacen lo suyo una sola vez: el segundo clic no cuenta, y tampoco cierra Configuración si cae en su fondo ([ventana-de-configuracion](../../configuracion/ventana-de-configuracion/) no se cierra con el segundo clic de un doble clic). En medio, la marca (Inditex · SIA) y el nombre de la sección, que entra subiendo al cambiar. A la derecha, el botón de la IA, que lleva al Chat, y en el Chat el de volver a la vista de la que se vino; sin la vista Chat, no sale.

Hay dos maquetas: quien solo tiene la mesa (con el Chat y los enlaces, como mucho) la lleva flotando sobre la vista; los demás, con la app empezando debajo (`body.brand-nav`).

## Cómo se invoca

`montarBarraDeArriba(host, { persona, chat, configuracion, candado, logo })`, desde `web/src/main.js`: `host` es `.app`; `chat`, `configuracion` y `candado` son los botones de la `.sidebar` (ocultos), que la barra pulsa, así que lo que hacen no se duplica; `logo`, la marca de Inditex que pone la composición. Devuelve `{ ponerTitulo(texto), ensenar(vista, texto, desde) }`: `ensenar` lo llama [cambiar-de-vista](../cambiar-de-vista/), con `desde` (`{ icono, titulo, ir }`) en el Chat; `ponerTitulo`, la vista de Métricas, por la composición.

## De qué depende

- Compartido de navegacion: `puedeVer` y `vistasDe` (si tiene el Chat y qué maqueta lleva).
- Compartido global: `ui/html.js` (`firstLetter`) y `ui/doble-clic.js` (`esUnClicDeMas`, el clic de más de un doble clic).
- De [acceso](../../acceso/): las vistas y el nombre de la persona, por la composición; bloquear es pulsar `#lock-btn`, que monta [bloquear](../../acceso/bloquear/).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: el recorrido del arrastre, el velo, cuándo bloquea, y qué maqueta lleva cada persona), con mutantes (`mutantes.js`), y la barra con el DOM simulado (`barra.test.js`: las piezas, el botón del Chat, el nombre de la sección, el arrastre, con medidas fijadas porque el DOM simulado no las calcula, y el doble clic sobre la inicial y el botón del Chat, que actúan una sola vez). Los e2e pulsan la inicial (abre Configuración), la arrastran un poco (no bloquea ni abre nada) y hacen doble clic en la inicial (Configuración se abre y se queda abierta) y en el botón del Chat (el Chat se abre y se queda abierto). Las pruebas encuentran la inicial, su recorrido, el botón del Chat y el nombre de la sección por su marca `data-marca` (`abrir-configuracion`, `recorrido-del-candado`, `ir-al-chat` y `titulo-de-la-seccion`).

## Estilos

`barra-de-arriba.css`: las dos maquetas (`body.brand-nav .app` y el hueco del Chat), la marca y el nombre de la sección (`.top-brand`, `.top-title` y su entrada `.top-title.in`), los botones (`.topbar`, `.top-btn` y `.top-chat`), la inicial con su recorrido, sus flechas y la meta del candado (`.top-user`, `.top-ini`, `.top-arrows` y `.top-lockmark`), el velo (`.lock-veil`), el icono de la IA (`.ia-icon`) y cómo entra la barra al arrancar (`body.booting` y `body.ready`).

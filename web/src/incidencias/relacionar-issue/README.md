# relacionar-issue (web)

Relacionar la issue tuya con otra, como padre e hija, desde la pestaña Relacionadas de su pantalla de trabajo. El formulario (el código de la otra y Relacionar) lo pinta [ver-relacionadas](../ver-relacionadas/) solo si la issue es tuya; esta feature lo atiende.

Enviar sin código, o solo con espacios, dice debajo que falta y no relaciona; escribir quita el aviso. Mientras relaciona, Relacionar se apaga y no vuelve a enviar, así que la relación va una sola vez aunque se pulse o se dé a Intro varias veces. Si el bridge la hace, la familia de esa issue se vuelve a pintar con lo que devuelve y avisa «Incidencias relacionadas.»; si no, dice debajo su motivo (por ejemplo, que la otra no está en la foto, que está cerrada o que las dos ya tienen familia), conserva lo escrito y vuelve a encender Relacionar. Quién es la padre lo decide el bridge.

## Cómo se invoca

`crearRelacion(raiz, { api, avisar, alRelacionar })` no devuelve nada. La composición (`web/src/main.js`) la crea al montar la mesa con el cliente del bridge, el aviso de la app y, en `alRelacionar(id, familia)`, el `repintar` de [ver-relacionadas](../ver-relacionadas/). La feature escucha en la raíz de la mesa lo que se escribe y se envía en el formulario, que lleva consigo el id de su issue.

## De qué depende

- El bridge: `POST /api/issues/:id/links` ([relacionar-issue](../../../../server/incidencias/relacionar-issue/)), que valida el código, decide la padre y, con la base, comprueba que la issue es tuya, por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`, `deLaIssue`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto de una issue tuya y otra más antigua en el workspace del bridge y la tuya cogida (`cogidas`).

La lógica pura (`ayudantes-reglas.js`: si falta el código y la petición) y el acceso al bridge (`ayudantes-bridge.js`) llevan unitarias y mutantes; enviar, el aviso, no repetir y el fallo, unitarias con el DOM simulado, y el e2e relaciona de verdad con doble clic y mira el grafo.

Las pruebas encuentran el formulario por `data-relacionar`, y el código, Relacionar y el aviso de lo que falta por su marca `data-marca` (`codigo-a-relacionar`, `relacionar`, `error-de-relacionar`); el aviso de la app, por la suya (`aviso`). El e2e no mira textos.

## Estilos

No lleva hoja propia: el formulario y su aviso los pinta y los viste [ver-relacionadas](../ver-relacionadas/).

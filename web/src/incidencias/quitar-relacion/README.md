# quitar-relacion (web)

Quitar una relación hecha en SIA desde la pestaña Relacionadas de la pantalla de trabajo de una issue tuya. El botón Quitar lo pinta [ver-relacionadas](../ver-relacionadas/) solo en las relaciones de SIA que puedes quitar; las de Remedy no lo llevan. Esta feature lo atiende.

Al pulsarlo, Quitar se apaga y no vuelve a pedir nada, así que se quita una sola vez aunque se pulse varias. Si el bridge la quita, la familia de esa issue se vuelve a pintar con lo que devuelve (o el aviso de que no está relacionada con ninguna) y avisa «Relación quitada.»; si no, avisa en rojo con su motivo y vuelve a encender Quitar. No pide confirmación. Una relación quitada solo se vuelve a hacer con «Buscar recurrencia», que sale únicamente mientras la incidencia es nueva (sin familia ni notas del método); si ya tiene su nota de recurrencia, no se puede rehacer desde SIA.

## Cómo se invoca

`crearQuitar(raiz, { api, avisar, avisarDelFallo, alQuitar })` no devuelve nada. La composición (`web/src/main.js`) la crea al montar la mesa con el cliente del bridge, el aviso de la app, su aviso en rojo y, en `alQuitar(id, familia)`, el `repintar` de [ver-relacionadas](../ver-relacionadas/). La feature escucha en la raíz de la mesa el clic en Quitar, que lleva consigo el id de su issue y el de la hija.

## De qué depende

- El bridge: `DELETE /api/issues/:id/links` ([quitar-relacion](../../../../server/incidencias/quitar-relacion/)), que con la base comprueba que la issue es tuya y que la relación es suya, por el cliente que le pasa la app.
- Compartido de incidencias ([compartido](../compartido/)): la ruta de la issue en el bridge (`ayudantes-bridge.js`, `deLaIssue`).
- Compartido global, solo en las pruebas: `ui/api.js` (`createApi`), `ui/pruebas/ayudantes-dom.js` (el DOM simulado), `ayudantes-red.js` (el bridge falso por red) y `ayudantes-marcas.js` (`conMarca`), en las unitarias; y en el e2e, el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`, con `supabase-falso.js` y sus constantes), con la foto en el workspace del bridge, la issue tuya cogida (`cogidas`) y su relación de SIA en `SIA_E2E_ENLACES`.

No toma decisiones propias: el acceso al bridge (`ayudantes-bridge.js`) lleva unitarias y mutantes; quitar, no repetir y el fallo, unitarias con el DOM simulado, y el e2e quita de verdad con doble clic y comprueba que solo se ofrece en la relación de SIA.

Las pruebas encuentran Quitar por `data-quitar-relacion` y su `data-child`, el grafo y su vacío por su marca `data-marca` (`arbol`, `sin-familia`) y el aviso de la app por la suya (`aviso`). El e2e no mira textos.

## Estilos

No lleva hoja propia: el botón lo pinta y lo viste [ver-relacionadas](../ver-relacionadas/).

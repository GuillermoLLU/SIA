# cambiar-de-vista

Qué vista se ve: una cada vez. Al enseñarla, esconde las demás, marca su botón del dock, pone su nombre en la barra de arriba, hace lo que esa vista pida al enseñarse (enfocar el Chat) y pinta su panel. Ir a una vista, además, la hace entrar en cascada (`ui/enter.js`); enseñarla tal cual (al arrancar, o al quitarle a alguien la vista en la que estaba), no. El Chat va por encima, sin dock (`body.in-chat`), y arriba lleva el botón de volver a la vista de la que se vino; del editor de skills, que no es un destino, a la de antes.

## Cómo se invoca

`crearVistas({ vistas, dock, barra, paneles, alEnsenar })`, desde `web/src/main.js`: `vistas`, cada vista con su elemento; `dock`, los botones del dock; `barra`, la de [barra-de-arriba](../barra-de-arriba/); `paneles`, la mesa, el Backlog y Métricas, con `show()`; `alEnsenar`, lo que hace cada vista al enseñarse. Devuelve `{ ensenar(vista), ir(vista), actual() }`.

## De qué depende

- Compartido global: `ui/enter.js` (`playEnter`) y `ui/html.js` (`svg`, los iconos del botón de volver en `constantes.js`, copia de los de [dock](../dock/)).
- Compartido global, solo en las pruebas: `ui/pruebas/ayudantes-dom.js`, `ui/pruebas/ayudantes-marcas.js` (`conMarca`) y el arnés de e2e de pantalla (`ui/pruebas/ayudantes-e2e.js`).

## Pruebas

En `pruebas/`: la lógica pura (`reglas.test.js`: el nombre de cada sección y a dónde se vuelve desde el Chat), con mutantes (`mutantes.js`), y las vistas con el DOM simulado (`vistas.test.js`). El e2e abre SIA en la mesa, va al Chat (sin dock) y vuelve a la mesa con su botón. Las pruebas encuentran las vistas y los botones por su marca `data-marca` (`vista-de-la-mesa`, `vista-del-chat` e `ir-al-chat`).

# navegacion (web)

El armazón de la web de SIA: encontrar el bridge, el arranque, la barra de arriba, el dock, qué vista se ve y volver a mirar lo que abre la base. No es ninguna pantalla de trabajo: es lo que envuelve a todas.

| Feature | Qué hace | Por dónde entra |
|---|---|---|
| [encontrar-el-bridge](encontrar-el-bridge/) | Dónde está el bridge: los puertos que pasa la app de escritorio o, en el navegador, el primero que responde (antes el de desarrollo) | Sale sola al abrir SIA |
| [arrancar](arrancar/) | El arranque por fases: el saludo de la portada, el campo y las barras; abriendo en la mesa, las barras ya | Sale sola al abrir SIA; el ratón abajo lo adelanta |
| [barra-de-arriba](barra-de-arriba/) | La inicial (abre Configuración; arrastrarla bloquea), la marca, el nombre de la sección y el botón del Chat o de volver | Arriba, siempre |
| [dock](dock/) | Los iconos de la mesa, el Backlog y Métricas que tiene cada persona; se atenúa al hacer scroll | Abajo, con más de un destino |
| [cambiar-de-vista](cambiar-de-vista/) | Una vista cada vez, su icono marcado y su nombre arriba; en el Chat, volver a la vista de la que se vino | El dock, el botón del Chat y la composición |
| [releer-permisos](releer-permisos/) | Lo que abre la base con la clave de quien ha entrado (Laboratorio, Administración, Enlaces), al entrar, al volver el foco y cada dos minutos | Sale sola |

La composición (`web/src/main.js`) las monta en orden: `encontrarElBridge` da las direcciones del bridge; `arrancar` empieza el arranque y la composición le pide revelar al pintar el Chat o al abrir en la mesa; `montarBarraDeArriba` y `montarElDock` reciben la persona y los botones de la `.sidebar`, y `crearVistas` recibe las vistas, los botones del dock y la barra; `vigilarLosPermisos` avisa de lo que abre la base y la composición enseña o esconde las cajas de Configuración. Lo que se provocan entre ellas (ir a una vista desde el dock, pintar el nombre de la sección en la barra) lo enlaza la composición.

## Compartido

- `compartido/ayudantes-vistas.js`: qué vistas tiene una persona (`vistasDe` y `puedeVer`), a dónde lleva el dock, en su orden (`destinos`, con `DEL_DOCK` en `compartido/constantes.js`: la mesa, el Backlog y Métricas) y con qué vista se abre la app (`primeraVista`: la primera del dock; sin ninguna, el Chat; sin Chat, el aviso de que no tiene vistas). Lo usan barra-de-arriba, dock y releer-permisos, y la composición.

Sus pruebas, con mutantes, en `compartido/pruebas/`.

## Datos

No es dueño de ningún dato. Lee las vistas de la persona que ha entrado (`views`), que son de [acceso](../acceso/): le llegan por la composición, en el usuario que da iniciar-sesion. Lo que abre la base lo pregunta al bridge (`GET /api/admin/check`, en releer-permisos).

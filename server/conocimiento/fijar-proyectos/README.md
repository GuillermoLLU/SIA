# fijar-proyectos (bridge)

Fija los proyectos de la base de conocimiento que ve una persona: los que se marcan, y ninguno más. Lee de la base los proyectos con su token, comprueba que cada id marcado sea la huella sha256 del token de alguno y guarda en la instancia el nombre y el token de cada uno, una sola vez (`platform_set_knowledge`). Lee la base cada vez, así que nunca asigna un proyecto que ya no está.

| Fallo | Cuándo |
|---|---|
| 400 «No se pueden leer los proyectos de la base: revisa la clave del dueño en la instancia.» | La instancia no tiene base, no tiene su clave del dueño, esa clave no abre la Administración de la base o la base no deja leer los proyectos |
| 409 «Algún grupo ya no existe en la base: vuelve a abrirla.» | Algún id marcado no es de un proyecto de la base |
| Estado de la instancia | La instancia lo rechaza, con su motivo |

En cualquier fallo no guarda nada.

## Cómo se invoca

`crearFijarProyectos(platform)` → `(jwt, id, proyectos)`, desde `server/index.js`, que se la pasa a [asignar-proyectos](../asignar-proyectos/) y a [dar-de-alta](../../acceso/dar-de-alta/). Los proyectos llegan ya validados (hasta 1000 huellas sha256). Todo va con el JWT de quien actúa.

## De qué depende

- La base de la instancia (`platform_list_bases`, `platform_base_access` y `platform_set_knowledge`), por el cliente que le pasa la composición, y la base de conocimiento (`sia_status` y la tabla `access_groups`), con supabase-js y la clave del dueño.
- Compartido de conocimiento: la huella de un token (`compartido/huella.js`), las cabeceras con las que se abre una base (`compartido/cabeceras.js`) y lo que abre una clave (`compartido/perms.js`).
- Compartido global: el error con estado (`shared/con-estado.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`plataformaFalsa`) y `compartido/pruebas/constantes.js`.
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

Leer los proyectos de la base es lo mismo que hace [ver-base](../ver-base/), duplicado: solo lo usan las dos. También está duplicada en sus pruebas la base de conocimiento falsa (`pruebas/ayudantes.js`: `baseDeProyectosFalsa`).

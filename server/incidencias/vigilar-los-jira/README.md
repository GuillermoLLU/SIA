# vigilar-los-jira (bridge)

Al arrancar el bridge y cada media hora mira, de golpe, los Jira de las issues pendientes del equipo de la foto puesta al día y se queda con su estado y con cuándo los miró. Dos miradas a la vez (el reloj y Refrescar) esperan a la misma. El reloj de la media hora no retiene el bridge al cerrarlo.

- Con Jira configurado (el de la persona o, con el Sandbox encendido, el Jira falso), le pregunta a él, con el cliente de Jira de Métricas y sin historial: un ticket con fecha de resolución, o con un estado que por su nombre ya está terminado (resuelto, cerrado, done, aceptado, finalizado…), está resuelto (`resolved`, con `at`, la fecha al minuto, si la tiene); uno descartado o cancelado, como en Métricas, descartado (`discarded`); lo demás y lo que Jira no conoce, abierto (`open`). Cada estado lleva además el nombre que tiene en Jira (`status`).
- Sin Jira, es de prueba: el estado de cada ticket sale de `<workspace>/issues/jira-prueba.json` (`{ "SISUPAC-9211": { "state": "resolved", "at": "2026-11-17 08:00" } }`), que solo existe en el equipo de quien prueba; lo que no está ahí, o si el fichero no está o no se puede leer, abierto.
- Sin pendientes con un Jira, no pregunta y se queda sin ninguno.
- Si Jira o la foto fallan, sigue con lo que había visto y lo dice en el registro del bridge.

## Cómo se invoca

`vigilarLosJira({ foto, fichero, jira, configuracion, registrar })` → `{ mirar, visto }`, desde `server/index.js`, con la foto, el Jira de prueba, el cliente de Jira de Métricas (`crearJira`, del que usa `tickets`), la conexión de Jira que se usa (`jiraOf`) y el registro. Da `visto` (`{ estados, mirado }`) a [ver-mesa](../ver-mesa/) y `mirar` (asíncrono: da `visto` cuando ha mirado) a [mirar-los-jira](../mirar-los-jira/) y a las rutas de la configuración, que lo llaman al encender o apagar el Sandbox: así se mira ya el otro Jira con la foto del otro Remedy.

## De qué depende

- El disco: el Jira de prueba.
- Dato ajeno: Jira, por el cliente que le pasa la composición.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición y que pone al día antes de mirar).
- Compartido global: `shared/jira.js` (`jiraKey` y `descartado`, que comparte con Métricas).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`carpetaTemporal`, `fotoCon`, `fotoQueSePoneAlDia`, `issue`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Las pendientes con un Jira están duplicadas en [ver-mesa](../ver-mesa/): solo las usan las dos.

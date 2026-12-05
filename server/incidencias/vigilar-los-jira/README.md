# vigilar-los-jira (bridge)

Al arrancar el bridge y cada media hora mira, de golpe, los Jira de las issues pendientes del equipo y se queda con su estado y con cuándo los miró. Hasta mirar Jira con el token de cada persona, es de prueba: el estado de cada ticket sale de `<workspace>/issues/jira-prueba.json` (`{ "SISUPAC-9211": { "state": "resolved", "at": "2026-11-17 08:00" } }`), que solo existe en el equipo de quien prueba; lo que no está ahí, o si el fichero no está o no se puede leer, abierto. El reloj de la media hora no retiene el bridge al cerrarlo.

## Cómo se invoca

`vigilarLosJira({ foto, fichero })` → `{ mirar, visto }`, desde `server/index.js`, con la foto y el Jira de prueba. Da `visto` (`{ estados, mirado }`) a [ver-mesa](../ver-mesa/) y `mirar` a [mirar-los-jira](../mirar-los-jira/).

## De qué depende

- El disco: el Jira de prueba.
- Compartido de incidencias: la foto (`compartido/foto.js`, `crearFoto`, que le da la composición).
- Compartido global: `shared/jira.js` (`jiraKey`).
- Compartido de incidencias, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`carpetaTemporal`, `fotoCon`, `issue`) y el arnés de sus e2e (`compartido/pruebas/ayudantes-e2e.js`: `abrirConIncidencias`, que arranca el bridge con la foto y la instancia falsa de las issues, `plataforma-falsa.js`).
- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`), por el de incidencias.

Las pendientes con un Jira están duplicadas en [ver-mesa](../ver-mesa/): solo las usan las dos.

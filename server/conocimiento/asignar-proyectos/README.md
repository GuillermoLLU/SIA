# asignar-proyectos (bridge)

`PUT /api/knowledge/people/:id/projects { projects }`: los proyectos de la base de conocimiento que ve una persona (vacío: ninguno). Los asigna con [fijar-proyectos](../fijar-proyectos/), que comprueba que sean de la base y los guarda en la instancia; después pone al día las claves de poder de esa persona y avisa a la sesión de quien llama, por si lo asignado era suyo. Si alguna clave no se pudo poner al día, lo dice en `warning` sin deshacer la asignación.

Valida en la entrada una lista de hasta 1000 ids de proyecto (la huella sha256 de su token: 64 cifras hexadecimales en minúscula).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, warning? }` | Asignados |
| 400 | Lo enviado no es una lista de proyectos, o no es JSON |
| 404 | El id no es de una persona (no es un uuid) |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la base | Lo rechaza la asignación o la instancia (p. ej. 409 «Algún grupo ya no existe en la base: vuelve a abrirla.», o 400 si no se pueden leer los proyectos de la base); 503 si no responde |

## Cómo se invoca

`rutaAsignarProyectos(asignarProyectos, sincronizarClaves, alCambiar)`, desde `server/index.js`, que le pasa `PUT /api/knowledge/people/:id/projects`, la asignación de proyectos ([fijar-proyectos](../fijar-proyectos/)), la puesta al día de las claves de esa persona ([poner-al-dia-claves](../poner-al-dia-claves/)) y qué hacer cuando cambia lo asignado (volver a leer lo de la sesión de quien llama).

## De qué depende

- La asignación de proyectos ([fijar-proyectos](../fijar-proyectos/)), las claves de poder ([poner-al-dia-claves](../poner-al-dia-claves/)) y la sesión de quien llama, por las funciones que le pasa la composición.
- Compartido global: `shared/http.js` (`json`, `readBody` y `failed`), `shared/ids.js` (`isUuid`) y `shared/aviso-de-claves.js` (`avisoDeClaves`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/constantes.js` (`GESTORA`, `BASE_E2E` y `PROYECTO_1`).

La validación de los proyectos es la misma que la del alta de una persona ([dar-de-alta](../../acceso/dar-de-alta/)), duplicada: es de otro dominio.

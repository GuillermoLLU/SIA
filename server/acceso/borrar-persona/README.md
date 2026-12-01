# borrar-persona (bridge)

`DELETE /api/users/:id`: borra a una persona. Primero quita sus claves de poder de las bases de conocimiento y después la borra con la Edge Function `sia-users` (`action: 'delete'`), con el JWT de quien llama; nadie se borra a sí mismo (lo decide la función).

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true }` | Borrada |
| 404 | El id no es de una persona (no es un uuid) |
| 401 / 403 | Sin sesión o sin la vista Personas (router) |
| Estado de la función | La función lo rechaza (p. ej. 403 «No puedes borrar tu propio usuario.»); 503 si no responde |

## Cómo se invoca

`rutaBorrarPersona(platform, sincronizarClaves)`, desde `server/index.js`, que le pasa `DELETE /api/users/:id` y la puesta al día de las claves (`knowledge.syncPeople`), a la que pide quitárselas todas (`{ drop: true }`).

## De qué depende

- La Edge Function `sia-users` de la instancia, por `platform.users`.
- Dato ajeno (conocimiento): las claves de poder, que quita la función que le pasa la composición.
- Compartido global: `shared/http.js` (`json` y `failed`) y `shared/ids.js` (`isUuid`).
- Compartido de acceso, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`baseFalsa` y `caidaDeLaBase`) y `compartido/pruebas/constantes.js` (`GESTOR`).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir` y `servirConSesion`), `shared/pruebas/constantes.js` (`E2E` y `QUIEN`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

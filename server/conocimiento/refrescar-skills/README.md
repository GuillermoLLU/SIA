# refrescar-skills (bridge)

`POST /api/skills/refresh`: baja a este equipo las skills de la base en uso y da las que salen en la paleta. No pide ningún permiso de la clave de poder. Si la base no responde, sigue valiendo la última copia.

| Respuesta | Cuándo |
|---|---|
| 200 `{ ok: true, skills }` | Siempre |
| 401 / 403 / 503 sin base | Sin sesión, sin la vista que pide la ruta o sin base en uso (router) |

## Cómo se invoca

`rutaRefrescarSkills(sincronizar, catalogo)(req, res, partes, contexto)`, desde `server/index.js`, que la crea con la bajada de skills ([sincronizar-skills](../sincronizar-skills/)) y el catálogo de la paleta ([catalogo-de-skills](../catalogo-de-skills/)) y le pasa `POST /api/skills/refresh`. Del contexto que da el router usa la base en uso (`base`).

## De qué depende

- Compartido global: `shared/http.js` (`json`).
- Compartido de conocimiento, solo en las pruebas: `compartido/pruebas/ayudantes.js` (`esperarA` y `servirConContexto`) y `compartido/pruebas/constantes.js` (la base de quien llama, la base con skills de los e2e y quien lo usa en ellos).
- Compartido global, solo en las pruebas: `shared/pruebas/ayudantes.js` (`pedir`), `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`, que sirve la base en uso con sus tablas).

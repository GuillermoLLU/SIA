# base-exigida (bridge)

Lo que necesita la base de conocimiento no sigue si no hay ninguna en uso: `server/router.js` la aplica a toda ruta que llega al contexto de la base, después de intentar cargar la de quien llama.

| Resultado | Cuándo |
|---|---|
| 503 con el motivo y `noDb: true` | No hay base en uso |
| Sigue | Hay base en uso, o es la versión (`/api/version`), que responde igual sin ella |

## Cómo se invoca

`baseExigida(base, parte)` → `{ status, body }` o `null`, desde `server/router.js`, con la base en uso y la primera parte de la ruta. Con respuesta, el router la manda tal cual.

## De qué depende

- Compartido global, solo en las pruebas: `shared/pruebas/constantes.js` (`E2E`) y el arnés de e2e del bridge (`shared/pruebas/ayudantes-e2e.js`: `abrirBridge`, con `supabase-falso.js`).

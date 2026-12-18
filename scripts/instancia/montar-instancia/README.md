# montar-instancia

La base de una instancia se monta ejecutando `supabase-platform.sql`, de la raíz del repositorio, entero en el SQL Editor de su proyecto de Supabase (los pasos, en [docs/instancia.md](../../../docs/instancia.md)). Esta feature lleva su comprobación y sus pruebas.

## Cómo se invoca

- **Comprobar una instancia montada**: pegar `verify.sql` en el SQL Editor del proyecto y ejecutarlo. Devuelve una fila por comprobación, con OK o FALLO, y solo lee: no cambia nada.
- **Probar el SQL**: `npm run test:platform`, que lanza `pruebas/run.sh`. Necesita Docker.

## De qué depende

- `supabase-platform.sql`, en la raíz del repositorio, que es lo que se monta y se prueba.
- Las personas del equipo, datos del dominio acceso ([server/acceso](../../../server/acceso/)): `verify.sql` lee `platform.users` (id, email, vistas y si está activa) y `auth.users` con su propia consulta, para comprobar que cada usuario de Auth tiene su persona y que alguien activo puede abrir Personas. De lo demás solo mira la estructura (tablas, funciones, permisos y disparadores), no sus filas.

## Pruebas

En `pruebas/`, en un Postgres en Docker: `run.sh` monta `supabase-platform.sql` sobre lo que da Supabase de serie (`00-supabase-like.sql`: `auth.users`, `auth.uid()` y los roles) y prueba el acceso por perfiles (`20-access.sql`): anon no ve ni ejecuta nada, cada vista abre lo suyo, la cola de Issues da cada issue a una sola persona, las reglas de reparto de serie se ven y se asignan pero no se cambian ni se borran, nadie cambia su propio rol ni sus vistas, se rechazan las claves secret y las direcciones ajenas, y la auditoría solo crece y no guarda tokens. Después vuelve a ejecutar el SQL encima, comprueba que no pierde datos ni repite la migración de la auditoría antigua, y pasa `verify.sql`, que tiene que salir todo en OK. No toca ninguna base real y, al acabar, borra el contenedor y su carpeta temporal.
